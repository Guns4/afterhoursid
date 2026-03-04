import { DefaultSession } from "next-auth";

declare module "next-auth" {
    interface Session {
        user: {
            id: string;
            role: string;
            username?: string | null;
            subscriptionStatus?: string;
            membershipStatus?: "FREE" | "SILVER" | "GOLD" | "PLATINUM";
        } & DefaultSession["user"];
    }

    interface User {
        role: string;
        username?: string | null;
        subscriptionStatus?: string;
        membershipStatus?: "FREE" | "SILVER" | "GOLD" | "PLATINUM";
    }
}
