import { auth } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import AdminDashboardClient from "./AdminDashboardClient";

export default async function AdminDashboardPage() {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
        redirect("/");
    }

    // Fetch users for management
    const usersRaw = await prisma.user.findMany({
        take: 20,
        orderBy: { id: 'desc' }
    });

    // Map to simple structure for the client
    const users = usersRaw.map((u: any) => ({
        id: u.id,
        name: u.name || "Unnamed",
        email: u.email || "No Email",
        role: u.role,
        subscriptionStatus: u.subscriptionStatus,
        isVerified: u.subscriptionStatus === "PLATINUM" // Assuming Platinum is Gold Tick for this demo
    }));

    return <AdminDashboardClient users={users} />;
}
