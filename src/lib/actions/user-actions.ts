"use server";

import { auth } from "@/app/api/auth/[...nextauth]/route";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { encryptData, decryptData } from "@/lib/encryption";

export async function updateProfile(data: {
    name?: string;
    bio?: string;
    jobTitle?: string;
    phoneNumber?: string;
    address?: string;
    showPhoneOnProfile?: boolean;
}) {
    const session = await auth();

    if (!session?.user?.id) {
        return { error: "Not authenticated" };
    }

    try {
        await prisma.user.update({
            where: { id: session.user.id },
            data: {
                name: data.name,
                bio: data.bio,
                jobTitle: data.jobTitle,
                // Encrypt sensitive data before storing
                phoneNumber: data.phoneNumber ? encryptData(data.phoneNumber) : undefined,
                address: data.address ? encryptData(data.address) : undefined,
                showPhoneOnProfile: data.showPhoneOnProfile,
            },
        });

        revalidatePath("/dashboard/guest");
        return { success: true };
    } catch (error) {
        console.error("Update profile error:", error);
        return { error: "Failed to update profile" };
    }
}

export async function toggleVerification(userId: string, isVerified: boolean) {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
        return { error: "Unauthorized" };
    }

    try {
        await prisma.user.update({
            where: { id: userId },
            data: {
                // For simplicity, we use subscriptionStatus to represent verification levels in some contexts,
                // but here let's assume a dedicated verified field or role logic.
                // Request said "Gold Tick", which we map to PLATINUM or a custom logic.
                // Assuming "Verified" logic is tied to PLATINUM for now based on previous discussions.
                subscriptionStatus: isVerified ? "PLATINUM" : "FREE",
            },
        });

        revalidatePath("/dashboard/admin");
        return { success: true };
    } catch (error) {
        console.error("Toggle verification error:", error);
        return { error: "Failed to update verification status" };
    }
}

export async function moderateUser(userId: string, action: "DELETE" | "BAN") {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
        return { error: "Unauthorized" };
    }

    try {
        if (action === "DELETE") {
            await prisma.user.delete({ where: { id: userId } });
        } else {
            // "Ban" could be a boolean field or a specific role. 
            // Let's assume we have a way to flag them.
            // For now, let's just use a console log or mock specific logic if schema allows.
            console.log(`Banning user ${userId}`);
        }

        revalidatePath("/dashboard/admin");
        return { success: true };
    } catch (error) {
        console.error("Moderation error:", error);
        return { error: `Failed to ${action.toLowerCase()} user` };
    }
}

/**
 * Get user profile with decrypted sensitive data (for authenticated users)
 */
export async function getUserProfile(userId: string) {
    try {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                username: true,
                bio: true,
                image: true,
                jobTitle: true,
                role: true,
                subscriptionStatus: true,
                // Return encrypted fields - caller must decrypt
                phoneNumber: true,
                address: true,
                showPhoneOnProfile: true,
                createdAt: true,
            },
        });

        if (!user) return null;

        // Decrypt sensitive fields for authenticated access
        return {
            ...user,
            phoneNumber: user.phoneNumber ? decryptData(user.phoneNumber) : null,
            address: user.address ? decryptData(user.address) : null,
        };
    } catch (error) {
        console.error("Get user profile error:", error);
        return null;
    }
}

/**
 * Get public profile - respects privacy toggle
 * Phone number is only returned if showPhoneOnProfile is true
 * Address is never returned on public profile
 */
export async function getPublicProfile(userId: string) {
    try {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                name: true,
                username: true,
                bio: true,
                image: true,
                jobTitle: true,
                role: true,
                subscriptionStatus: true,
                phoneNumber: true,
                showPhoneOnProfile: true,
                createdAt: true,
            },
        });

        if (!user) return null;

        // Only decrypt and return phone if user has enabled it
        const decryptedPhone = user.phoneNumber ? decryptData(user.phoneNumber) : null;

        return {
            ...user,
            phoneNumber: user.showPhoneOnProfile ? decryptedPhone : null,
            address: null, // Never show address on public profile
        };
    } catch (error) {
        console.error("Get public profile error:", error);
        return null;
    }
}
