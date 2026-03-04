"use server";

import { auth } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";

// ============================================
// LIVE COMMENT SERVER ACTIONS
// For Interactive Live Streaming Feature
// ============================================

/**
 * Send a new comment to a live session
 * Requires authentication - only logged in users can comment
 */
export async function sendComment(sessionId: string, content: string) {
    const session = await auth();

    // Check authentication
    if (!session?.user?.id) {
        return { error: "Silakan login terlebih dahulu untuk mengirim komentar" };
    }

    // Validate content
    if (!content || content.trim().length === 0) {
        return { error: "Komentar tidak boleh kosong" };
    }

    if (content.length > 500) {
        return { error: "Komentar terlalu panjang (maksimal 500 karakter)" };
    }

    try {
        // Check if session exists and is active
        const liveSession = await prisma.liveSession.findUnique({
            where: { id: sessionId },
            include: { post: true },
        });

        if (!liveSession) {
            return { error: "Sesi live tidak ditemukan" };
        }

        if (!liveSession.isActive) {
            return { error: "Sesi live sudah berakhir" };
        }

        // Check if user is the owner (can bypass some restrictions)
        const isOwner = liveSession.post.userId === session.user.id;

        // Create the comment
        const comment = await prisma.liveComment.create({
            data: {
                sessionId,
                userId: session.user.id,
                content: content.trim(),
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        image: true,
                        role: true,
                        username: true,
                    },
                },
            },
        });

        // Return the comment with user info for real-time broadcast
        return {
            success: true,
            comment: {
                id: comment.id,
                sessionId: comment.sessionId,
                userId: comment.userId,
                userName: comment.user.name || comment.user.username || "Anonymous",
                userImage: comment.user.image || undefined,
                userRole: comment.user.role,
                content: comment.content,
                isHidden: false,
                isDeleted: false,
                likeCount: 0,
                createdAt: comment.createdAt,
            },
        };
    } catch (error) {
        console.error("Send comment error:", error);
        return { error: "Gagal mengirim komentar" };
    }
}

/**
 * Hide a comment (for owners/moderators)
 * Owner can hide inappropriate comments
 */
export async function hideComment(commentId: string) {
    const session = await auth();

    if (!session?.user?.id) {
        return { error: "Unauthorized" };
    }

    try {
        // Find the comment
        const comment = await prisma.liveComment.findUnique({
            where: { id: commentId },
            include: {
                session: {
                    include: {
                        post: true,
                    },
                },
            },
        });

        if (!comment) {
            return { error: "Komentar tidak ditemukan" };
        }

        // Only the owner of the live session can hide comments
        if (comment.session.post.userId !== session.user.id) {
            // Also allow admins
            if (session.user.role !== "ADMIN") {
                return { error: "Unauthorized - hanya owner yang dapat menyembunyikan komentar" };
            }
        }

        // Hide the comment
        await prisma.liveComment.update({
            where: { id: commentId },
            data: {
                isHidden: true,
                hiddenBy: session.user.id,
            },
        });

        return { success: true, commentId };
    } catch (error) {
        console.error("Hide comment error:", error);
        return { error: "Gagal menyembunyikan komentar" };
    }
}

/**
 * Delete a comment permanently (for owners/moderators)
 */
export async function deleteComment(commentId: string) {
    const session = await auth();

    if (!session?.user?.id) {
        return { error: "Unauthorized" };
    }

    try {
        // Find the comment
        const comment = await prisma.liveComment.findUnique({
            where: { id: commentId },
            include: {
                session: {
                    include: {
                        post: true,
                    },
                },
            },
        });

        if (!comment) {
            return { error: "Komentar tidak ditemukan" };
        }

        // Only the owner of the live session can delete comments
        if (comment.session.post.userId !== session.user.id) {
            // Also allow admins
            if (session.user.role !== "ADMIN") {
                return { error: "Unauthorized - hanya owner yang dapat menghapus komentar" };
            }
        }

        // Delete the comment
        await prisma.liveComment.delete({
            where: { id: commentId },
        });

        return { success: true, commentId };
    } catch (error) {
        console.error("Delete comment error:", error);
        return { error: "Gagal menghapus komentar" };
    }
}

/**
 * Get live session details
 */
export async function getLiveSession(postId: string) {
    try {
        const liveSession = await prisma.liveSession.findUnique({
            where: { postId },
            include: {
                post: {
                    select: {
                        id: true,
                        userId: true,
                        thumbnailGif: true,
                        videoUrl: true,
                    },
                },
            },
        });

        return liveSession;
    } catch (error) {
        console.error("Get live session error:", error);
        return null;
    }
}

/**
 * Get comments for a live session (with pagination)
 */
export async function getLiveComments(sessionId: string, limit = 50) {
    try {
        const comments = await prisma.liveComment.findMany({
            where: {
                sessionId,
                isHidden: false,
                isDeleted: false,
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        image: true,
                        role: true,
                        username: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
            take: limit,
        });

        return comments.map((comment: any) => ({
            id: comment.id,
            sessionId: comment.sessionId,
            userId: comment.userId,
            userName: comment.user.name || comment.user.username || "Anonymous",
            userImage: comment.user.image,
            userRole: comment.user.role,
            content: comment.content,
            isHidden: comment.isHidden,
            isDeleted: comment.isDeleted,
            likeCount: comment.likeCount,
            createdAt: comment.createdAt,
        }));
    } catch (error) {
        console.error("Get live comments error:", error);
        return [];
    }
}

/**
 * Increment viewer count for a live session
 */
export async function joinLiveSession(sessionId: string) {
    try {
        await prisma.liveSession.update({
            where: { id: sessionId },
            data: {
                viewerCount: { increment: 1 },
            },
        });

        return { success: true };
    } catch (error) {
        console.error("Join live session error:", error);
        return { error: "Gagal bergabung ke sesi live" };
    }
}

/**
 * Decrement viewer count when leaving a live session
 */
export async function leaveLiveSession(sessionId: string) {
    try {
        await prisma.liveSession.update({
            where: { id: sessionId },
            data: {
                viewerCount: { decrement: 1 },
            },
        });

        return { success: true };
    } catch (error) {
        console.error("Leave live session error:", error);
        return { error: "Gagal meninggalkan sesi live" };
    }
}

/**
 * Like a live session (increment like count)
 */
export async function likeLiveSession(sessionId: string) {
    try {
        const session = await prisma.liveSession.update({
            where: { id: sessionId },
            data: {
                likeCount: { increment: 1 },
            },
        });

        return { success: true, likeCount: session.likeCount };
    } catch (error) {
        console.error("Like live session error:", error);
        return { error: "Gagal memberikan like" };
    }
}
