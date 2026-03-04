import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import prisma from "@/lib/prisma";
import type { Adapter } from "next-auth/adapters";

export const { handlers, auth, signIn, signOut } = NextAuth({
    adapter: PrismaAdapter(prisma) as Adapter,
    providers: [
        GoogleProvider({
            clientId: process.env.GOOGLE_CLIENT_ID || "",
            clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
        }),
    ],
    callbacks: {
        /**
         * JWT callback - Add custom fields to JWT token
         * This runs on every sign-in and token refresh
         */
        async jwt({ token, user, account, profile }: any) {
            // Add user data on initial sign in
            if (user || account) {
                // Fetch full user from database to get role and venueId
                const fullUser = await prisma.user.findUnique({
                    where: { id: user.id },
                    select: {
                        id: true,
                        role: true,
                        username: true,
                        subscriptionStatus: true,
                    },
                });

                if (fullUser) {
                    token.id = fullUser.id;
                    token.role = fullUser.role;
                    token.username = fullUser.username;
                    token.subscriptionStatus = fullUser.subscriptionStatus;

                    // If user is OWNER, get their venue ID
                    if (fullUser.role === 'OWNER') {
                        const venue = await prisma.venue.findFirst({
                            where: { ownerId: fullUser.id },
                            select: { id: true },
                        });
                        token.venueId = venue?.id || null;
                    }
                }
            }
            return token;
        },

        /**
         * Session callback - Add custom fields to session
         * This runs whenever a session is accessed
         */
        async session({ session, token }: any) {
            // Add user data from token to session
            if (token) {
                session.user.id = token.id;
                session.user.role = token.role;
                session.user.username = token.username;
                session.user.subscriptionStatus = token.subscriptionStatus;
                session.user.venueId = token.venueId || null;
            }
            return session;
        },
    },
    pages: {
        signIn: '/login', // optional custom login page
    },
    session: {
        strategy: 'jwt', // Use JWT for sessions (stateless)
    },
    jwt: {
        // JWT configuration
        maxAge: 30 * 24 * 60 * 60, // 30 days
    },
});

export const { GET, POST } = handlers;
