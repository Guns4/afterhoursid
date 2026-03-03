"use server";

import { auth } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { PostType } from "@/types";

export { PostType };

export async function createPost(formData: { type: PostType; caption: string; imageUrl: string }) {
    const session = await auth();

    if (!session?.user?.id) {
        return { error: "You must be logged in to post." };
    }

    const { type, caption, imageUrl } = formData;

    // Fetch user with posts to check limits
    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: { posts: true }
    });

    if (!user) return { error: "User not found." };

    // 1. STORY LOGIC: FREE users allow 1 story every 24h
    if (type === "STORY" && user.subscriptionStatus === "FREE") {
        if (user.lastStoryAt) {
            const lastStoryTime = new Date(user.lastStoryAt).getTime();
            const now = new Date().getTime();
            const hoursSinceLastStory = (now - lastStoryTime) / (1000 * 60 * 60);

            if (hoursSinceLastStory < 24) {
                return {
                    error: "LIMIT_REACHED",
                    message: "Free users can only post 1 story every 24 hours. Upgrade to Silver for unlimited stories!",
                    nextAvailable: Math.ceil(24 - hoursSinceLastStory)
                };
            }
        }
    }

    // 2. FEED LOGIC: FREE users allow max 3 total posts
    if (type === "FEED" && user.subscriptionStatus === "FREE") {
        const feedPostCount = await prisma.post.count({
            where: { userId: user.id, type: "FEED" }
        });
        
        if (feedPostCount >= 3) {
            return {
                error: "LIMIT_REACHED",
                message: "You have reached your limit of 3 feed posts. Upgrade to Silver for unlimited posts!"
            };
        }
    }

    // 3. PREMIUM ACCESS: SILVER, GOLD, PLATINUM skip these checks (handled by if conditions above)

    // Proceed to create post
    try {
        // Prepare transaction operations with proper typing
        const operations: Prisma.PrismaPromise<any>[] = [
            prisma.post.create({
                data: {
                    userId: user.id,
                    type,
                    caption,
                    imageUrl,
                }
            })
        ];

        // Update lastStoryAt if it's a story
        if (type === "STORY") {
            operations.push(
                prisma.user.update({
                    where: { id: user.id },
                    data: { lastStoryAt: new Date() }
                })
            );
        }

        await prisma.$transaction(operations);

        revalidatePath("/");
        revalidatePath(`/${user.username}`);
        revalidatePath("/dashboard/guest");

        return { success: true };
    } catch (err) {
        console.error("Post creation error:", err);
        return { error: "Failed to create post. Please try again." };
    }
}
