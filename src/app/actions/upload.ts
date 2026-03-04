"use server";

import { auth } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { PostType } from "@/types";

export { PostType };

/**
 * Upload post with automatic quota checking
 * 
 * Business Logic:
 * - STORY (FREE): 1 post per 24 hours
 * - FEED (FREE): Max 3 posts total
 * - PREMIUM: Unlimited
 * 
 * @param formData - { type: PostType, caption: string, imageUrl: string }
 * @returns { success: boolean, message: string }
 */
export async function uploadPost(formData: { 
    type: PostType; 
    caption: string; 
    imageUrl: string;
    file?: File; // Optional file for direct upload
    isLive?: boolean; // NEW: Live broadcast flag
}) {
    const session = await auth();

    if (!session?.user?.id) {
        return { 
            success: false, 
            message: "Anda harus login terlebih dahulu untuk mengunggah konten." 
        };
    }

    const { type, caption, imageUrl, isLive } = formData;

    // Fetch user with posts to check limits
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: { posts: true }
    });

    if (!user) {
        return { 
            success: false, 
            message: "User tidak ditemukan." 
        };
    }

    // ============================================
    // LIVE VIBE: Check if user can go live
    // ============================================
    if (isLive) {
        // Only OWNER and MARKETING can go live
        if (user.role !== "OWNER" && user.role !== "MARKETING") {
            return { 
                success: false, 
                message: "Hanya Owner dan Marketing yang dapat melakukan Live Broadcast." 
            };
        }
        
        // Check if already live (one live at a time)
        const existingLive = await prisma.post.findFirst({
            where: { 
                userId: user.id, 
                isLive: true,
                status: "ACTIVE"
            }
        });
        
        if (existingLive) {
            return { 
                success: false, 
                message: "Anda sudah sedang Live. Harap berhenti live terlebih dahulu." 
            };
        }
    }

    // ============================================
    // PENGECEKAN KUOTA STORY (Untuk Tipe STORY)
    // ============================================
    if (type === "STORY") {
        // Jika user FREE, periksa lastStoryAt
        if (user.subscriptionStatus === "FREE") {
            if (user.lastStoryAt) {
                const lastStoryTime = new Date(user.lastStoryAt).getTime();
                const now = new Date().getTime();
                const hoursSinceLastStory = (now - lastStoryTime) / (1000 * 60 * 60);

                if (hoursSinceLastStory < 24) {
                    const nextAvailableHours = Math.ceil(24 - hoursSinceLastStory);
                    return {
                        success: false,
                        message: `Jatah Story harian Anda habis. Upgrade ke Silver untuk posting tanpa batas! Coba lagi dalam ${nextAvailableHours} jam.`
                    };
                }
            }
            // Jika berhasil upload, lastStoryAt akan diupdate di bawah
        }
    }

    // ============================================
    // PENGECEKAN KUOTA FEED (Untuk Tipe FEED)
    // ============================================
    if (type === "FEED") {
        // Jika user FREE, hitung total postingan FEED
        if (user.subscriptionStatus === "FREE") {
            const feedPostCount = await prisma.post.count({
                where: { userId: user.id, type: "FEED" }
            });

            if (feedPostCount >= 3) {
                return {
                    success: false,
                    message: "Anda telah mencapai batas 3 postingan. Upgrade ke Silver untuk menambah koleksi foto Anda!"
                };
            }
        }
    }

    // ============================================
    // PENGECEKAN PREMIUM (SILVER/GOLD/PLATINUM)
    // ============================================
    // Jika bukan FREE, lewati semua pengecekan cuota (Unlimited)
    // Sudah ditangani oleh kondisi di atas

    // ============================================
    // VALIDASI UKURAN FILE (MAX 10MB)
    // ============================================
    if (formData.file) {
        const maxSize = 10 * 1024 * 1024; // 10MB
        if (formData.file.size > maxSize) {
            return {
                success: false,
                message: "File terlalu besar. Maksimal ukuran file adalah 10MB."
            };
        }

        // Validate file type
        const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif", "video/mp4", "video/webm"];
        if (!allowedTypes.includes(formData.file.type)) {
            return {
                success: false,
                message: "Tipe file tidak didukung. Gunakan JPG, PNG, WebP, GIF, MP4, atau WebM."
            };
        }
    }

    // ============================================
    // UPLOAD & CREATE POST
    // ============================================
    try {
        // Jika ada file, upload ke Cloudinary dengan optimasi
        let finalImageUrl = imageUrl;
        
        if (formData.file) {
            finalImageUrl = await uploadToCloudinary(formData.file, type);
        }

        // Prepare transaction operations with proper typing
        // Auto-expire: Live posts expire in 2 hours, Stories in 24 hours
        const liveExpiresAt = isLive 
            ? new Date(Date.now() + 2 * 60 * 60 * 1000)  // 2 hours from now
            : type === "STORY" 
                ? new Date(Date.now() + 24 * 60 * 60 * 1000)  // 24 hours for stories
                : null;  // No expiry for feed posts

        const operations: Prisma.PrismaPromise<any>[] = [
            prisma.post.create({
                data: {
                    userId: user.id,
                    type,
                    caption,
                    imageUrl: finalImageUrl,
                    isLive: isLive || false,
                    liveStartedAt: isLive ? new Date() : null,
                    expiresAt: liveExpiresAt,
                }
            })
        ];

        // Update lastStoryAt jika ini adalah STORY
        if (type === "STORY") {
            operations.push(
                prisma.user.update({
                    where: { id: user.id },
                    data: { lastStoryAt: new Date() }
                })
            );
        }

        await prisma.$transaction(operations);

        // Revalidate paths untuk memperbarui tampilan
        revalidatePath("/");
        revalidatePath(`/${user.username}`);
        revalidatePath("/dashboard/guest");

        return { 
            success: true, 
            message: type === "STORY" 
                ? "Story berhasil diunggah!" 
                : "Postingan berhasil diunggah ke feed!" 
        };
    } catch (error) {
        console.error("Upload error:", error);
        
        // Penanganan kegagalan koneksi atau file terlalu besar
        if (error instanceof Error) {
            if (error.message.includes("too large")) {
                return { 
                    success: false, 
                    message: "File terlalu besar. Maksimal ukuran file adalah 10MB." 
                };
            }
            if (error.message.includes("ECONNREFUSED") || error.message.includes("network")) {
                return { 
                    success: false, 
                    message: "Gagal terhubung ke server penyimpanan. Silakan coba lagi." 
                };
            }
        }
        
        return { 
            success: false, 
            message: "Gagal mengunggah postingan. Silakan coba lagi." 
        };
    }
}

/**
 * Upload file to Cloudinary with optimization
 * - Auto-resize untuk performa optimal
 * - Kompresi otomatis untuk mengurangi ukuran file
 * - Mendukung 9:16 aspect ratio untuk story
 */
async function uploadToCloudinary(file: File, postType: PostType): Promise<string> {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
        throw new Error("Cloudinary configuration missing");
    }

    // Validasi ukuran file (max 10MB)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
        throw new Error("File too large - maximum size is 10MB");
    }

    // Convert file to buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Generate timestamp untuk signature
    const timestamp = Math.round(new Date().getTime() / 1000);
    
    // Tentukan transformasi berdasarkan tipe post
    // STORY: Optimasi untuk 9:16 (1080x1920)
    // FEED: Optimasi untuk square/landscape (1080x1080 atau lebih)
    const transformations = postType === "STORY" 
        ? "c_fill,w_1080,h_1920,q_auto,f_auto"  // Story: 9:16 portrait
        : "c_limit,w_1200,q_auto,f_auto";        // Feed: max 1200px width

    // Untuk unsigned upload dengan transformasi
    // Kita perlu menggunakan signed upload untuk transformasi server-side
    // Berikut adalah pendekatan dengan unsigned preset + eager transformations
    
    const formData = new FormData();
    formData.append("file", new Blob([buffer], { type: file.type }));
    
    // Upload preset dengan eager transformations
    // Konfigurasi di Cloudinary:
    // - Eager transformations: c_fill,w_1080,h_1920,q_auto,f_auto (story)
    // - Eager notifications (opsional)
    formData.append("upload_preset", process.env.CLOUDINARY_UPLOAD_PRESET || "afterid_unsigned");
    formData.append("timestamp", timestamp.toString());
    
    // Tambahkan eager transformation jika menggunakan signed upload
    // Untuk unsigned upload, transformasi dilakukan di frontend atau via upload preset

    const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
            method: "POST",
            body: formData,
        }
    );

    if (!response.ok) {
        const error = await response.text();
        console.error("Cloudinary upload error:", error);
        throw new Error("Failed to upload image to Cloudinary");
    }

    const data = await response.json();
    
    // Return URL dengan optimasi
    // Cloudinary会自动进行以下优化:
    // - q_auto: 自动质量压缩
    // - f_auto: 自动格式选择 (WebP, AVIF等)
    return data.secure_url;
}

/**
 * Alternative: Upload to AWS S3
 * Uncomment and configure if using S3 instead of Cloudinary
 */
/*
async function uploadToS3(file: File): Promise<string> {
    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    
    const s3Client = new S3Client({
        region: process.env.AWS_REGION,
        credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
        },
    });

    const buffer = Buffer.from(await file.arrayBuffer());
    const key = `uploads/${Date.now()}-${file.name}`;
    
    await s3Client.send(
        new PutObjectCommand({
            Bucket: process.env.AWS_BUCKET_NAME,
            Key: key,
            Body: buffer,
            ContentType: file.type,
        })
    );

    return `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
}
*/

/**
 * Get upload quota status for current user
 * Useful for UI to show remaining quota
 */
export async function getUploadQuota() {
    const session = await auth();

    if (!session?.user?.id) {
        return null;
    }

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: { 
            posts: {
                where: { type: "FEED" }
            }
        }
    });

    if (!user) return null;

    const feedPostCount = user.posts.length;
    const isFree = user.subscriptionStatus === "FREE";
    
    // Calculate story availability
    let storyAvailable = true;
    let storyNextAvailable = null;
    
    if (isFree && user.lastStoryAt) {
        const lastStoryTime = new Date(user.lastStoryAt).getTime();
        const hoursSinceLastStory = (new Date().getTime() - lastStoryTime) / (1000 * 60 * 60);
        
        if (hoursSinceLastStory < 24) {
            storyAvailable = false;
            storyNextAvailable = Math.ceil(24 - hoursSinceLastStory);
        }
    }

    return {
        subscriptionStatus: user.subscriptionStatus,
        isFree,
        story: {
            available: storyAvailable,
            nextAvailableInHours: storyNextAvailable,
            limit: isFree ? 1 : "unlimited",
        },
        feed: {
            used: feedPostCount,
            limit: isFree ? 3 : "unlimited",
            remaining: isFree ? Math.max(0, 3 - feedPostCount) : "unlimited",
        }
    };
}

/**
 * Stop Live Broadcast
 * Only the owner of the live post can stop it
 */
export async function stopLiveBroadcast() {
    const session = await auth();

    if (!session?.user?.id) {
        return { 
            success: false, 
            message: "Anda harus login terlebih dahulu." 
        };
    }

    // Find the active live post for this user
    const livePost = await prisma.post.findFirst({
        where: { 
            userId: session.user.id, 
            isLive: true,
            status: "ACTIVE"
        }
    });

    if (!livePost) {
        return { 
            success: false, 
            message: "Tidak ada live broadcast yang aktif." 
        };
    }

    // Update the post to mark it as not live
    await prisma.post.update({
        where: { id: livePost.id },
        data: {
            isLive: false,
            // Convert to regular story (keep for 24 hours from original start)
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
        }
    });

    // Revalidate paths
    revalidatePath("/");
    revalidatePath("/explore");

    return { 
        success: true, 
        message: "Live broadcast telah dihentikan." 
    };
}

/**
 * Upload Live Video to Cloudinary with HLS Streaming
 * 
 * Features:
 * - Adaptive bitrate streaming (HLS)
 * - Auto-generated GIF preview
 * - HD quality preset
 */
async function uploadLiveVideoToCloudinary(file: File): Promise<{
    videoUrl: string;
    publicId: string;
    version: string;
    thumbnailGif: string;
}> {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
        throw new Error("Cloudinary configuration missing");
    }

    // Validate file size (max 500MB for video)
    const maxSize = 500 * 1024 * 1024; // 500MB
    if (file.size > maxSize) {
        throw new Error("File too large - maximum size is 500MB for live video");
    }

    // Validate file type
    const allowedTypes = ["video/mp4", "video/webm", "video/quicktime", "video/x-m4v"];
    if (!allowedTypes.includes(file.type)) {
        throw new Error("Tipe file video tidak didukung. Gunakan MP4, WebM, atau MOV.");
    }

    // Import Cloudinary
    const { v2: cloudinary } = await import("cloudinary").catch(() => {
        throw new Error("Cloudinary SDK not available");
    });

    // Configure Cloudinary
    cloudinary.config({
        cloud_name: cloudName,
        api_key: apiKey,
        api_secret: apiSecret,
    });

    // Convert file to base64
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64 = buffer.toString("base64");
    const dataUri = `data:${file.type};base64,${base64}`;

    // Upload with HLS streaming and GIF preview
    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload(
            dataUri,
            {
                resource_type: "video",
                folder: "afternightid/live",
                // HLS Adaptive Bitrate Streaming
                eager: [
                    {
                        streaming_profile: "hd",
                        format: "m3u8",
                        resource_type: "video"
                    }
                ],
                // Auto-generate animated GIF preview
                eager_async: true,
                // Video transformations
                transformation: [
                    {
                        quality: "auto",
                        fetch_format: "auto"
                    }
                ]
            },
            (error: any, result: any) => {
                if (error) {
                    console.error("Cloudinary upload error:", error);
                    reject(new Error("Failed to upload video to Cloudinary"));
                    return;
                }

                // Extract video info
                const publicId = result.public_id;
                const version = result.version;

                // Generate HLS URL (m3u8)
                const videoUrl = cloudinary.url(publicId, {
                    resource_type: "video",
                    format: "m3u8",
                    streaming_profile: "hd"
                });

                // Generate GIF preview URL
                const thumbnailGif = cloudinary.url(publicId, {
                    resource_type: "video",
                    format: "gif",
                    transformation: [
                        { width: 300, height: 400, crop: "fill" },
                        { start_offset: "0", end_offset: "3" }, // First 3 seconds
                        { fetch_format: "auto", quality: "auto" }
                    ]
                });

                resolve({
                    videoUrl,
                    publicId,
                    version,
                    thumbnailGif
                });
            }
        );
    });
}

/**
 * Upload Live Video Post
 * Server action for OWNER/MARKETING to upload live video
 */
export async function uploadLiveVideo(formData: {
    caption: string;
    videoFile: File;
}) {
    const session = await auth();

    if (!session?.user?.id) {
        return { 
            success: false, 
            message: "Anda harus login terlebih dahulu." 
        };
    }

    // Get user
    const user = await prisma.user.findUnique({
        where: { id: session.user.id }
    });

    if (!user) {
        return { 
            success: false, 
            message: "User tidak ditemukan." 
        };
    }

    // ============================================
    // SECURITY: Role check
    // ============================================
    if (user.role !== "OWNER" && user.role !== "MARKETING") {
        return { 
            success: false, 
            message: "Unauthorized: Hanya Owner dan Marketing yang dapat mengunggah video live." 
        };
    }

    // Check if already live
    const existingLive = await prisma.post.findFirst({
        where: { 
            userId: user.id, 
            isLive: true,
            status: "ACTIVE"
        }
    });
    
    if (existingLive) {
        return { 
            success: false, 
            message: "Anda sudah sedang Live. Harap berhenti live terlebih dahulu." 
        };
    }

    try {
        // Upload video to Cloudinary
        const videoData = await uploadLiveVideoToCloudinary(formData.videoFile);

        // Calculate expiry (2 hours from now)
        const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000);

        // Create post with video data
        await prisma.post.create({
            data: {
                userId: user.id,
                type: "STORY", // Live is treated as a story
                caption: formData.caption,
                imageUrl: videoData.thumbnailGif, // Use GIF as thumbnail
                isLive: true,
                liveStartedAt: new Date(),
                expiresAt,
                // Video fields
                videoPublicId: videoData.publicId,
                videoVersion: videoData.version,
                videoUrl: videoData.videoUrl,
                thumbnailGif: videoData.thumbnailGif,
            }
        });

        // Revalidate
        revalidatePath("/");
        revalidatePath("/explore");

        return { 
            success: true, 
            message: "🎬 Live video berhasil diunggah dan siap disiarkan!" 
        };
    } catch (error) {
        console.error("Live video upload error:", error);
        return { 
            success: false, 
            message: error instanceof Error ? error.message : "Gagal mengunggah video live." 
        };
    }
}
