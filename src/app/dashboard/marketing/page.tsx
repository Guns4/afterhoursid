import { auth } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import MarketingDashboardClient from "./MarketingDashboardClient";

export default async function MarketingDashboardPage() {
    const session = await auth();

    if (!session?.user || session.user.role !== "MARKETING") {
        redirect("/");
    }

    // Mock data for the detailed dashboard
    const stats = {
        waClicks: 1248,
        profileViews: 3492,
        activePromos: 2,
        conversionRate: "35%"
    };

    const promos = [
        { title: "Weekend Free Flow", description: "Complimentary drink for first 50 guests", clicks: 428, lift: 15, status: "ACTIVE" },
        { title: "VIP Bottle Service -10%", description: "Limited time discount on top shelf", clicks: 156, lift: 8, status: "EXPIRING" }
    ];

    return <MarketingDashboardClient stats={stats} promos={promos} />;
}
