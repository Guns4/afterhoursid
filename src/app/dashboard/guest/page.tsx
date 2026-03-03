import { auth } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import GuestDashboardClient from "./GuestDashboardClient";
import { decryptData } from "@/lib/encryption";

export default async function GuestDashboardPage() {
    const session = await auth();

    if (!session?.user) {
        redirect("/");
    }

    const user = await prisma.user.findUnique({
        where: { id: session.user.id },
        include: { posts: true, subscriptions: true }
    });

    if (!user) redirect("/");

    // Decrypt sensitive data for display in dashboard
    const decryptedPhoneNumber = user.phoneNumber ? decryptData(user.phoneNumber) : null;
    const decryptedAddress = user.address ? decryptData(user.address) : null;

    return <GuestDashboardClient 
        user={{
            id: user.id,
            name: user.name,
            username: user.username,
            bio: user.bio,
            jobTitle: user.jobTitle,
            phoneNumber: decryptedPhoneNumber,
            image: user.image,
            subscriptionStatus: user.subscriptionStatus,
            role: user.role,
            lastStoryAt: user.lastStoryAt,
            posts: user.posts,
            subscriptions: user.subscriptions,
            showPhoneOnProfile: user.showPhoneOnProfile
        }} 
    />;
}
