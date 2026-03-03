import { auth } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import OwnerDashboardClient from "./OwnerDashboardClient";

export default async function OwnerDashboardPage() {
    const session = await auth();

    if (!session?.user || session.user.role !== "OWNER") {
        redirect("/");
    }

    const business = {
        name: "Sky High Lounge",
        category: "Lounge & Bar",
        isVerified: true,
        verificationLevel: "GOLD" as const
    };

    const staff = [
        { name: "John Doe", role: "MARKETING", leads: 428 },
        { name: "Jane Smith", role: "MARKETING", leads: 284 }
    ];

    return <OwnerDashboardClient business={business} staff={staff} />;
}
