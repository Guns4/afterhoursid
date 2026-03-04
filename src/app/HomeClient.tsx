"use client";

import { useState } from "react";
import { Session } from "next-auth";
import { HeroSection } from "@/components/home/HeroSection";
import { PostCard } from "@/components/home/PostCard";
import { CreatePostButton } from "@/components/home/CreatePostButton";
import { HeroStoryBar } from "@/components/home/HeroStoryBar";
import { StoryViewer } from "@/components/home/StoryViewer";
import { PremiumModal } from "@/components/home/PremiumModal";
import { Footer } from "@/components/layout/Footer";

interface Post {
    id: string;
    imageUrl: string;
    caption: string | null;
    type: "STORY" | "FEED";
    user: {
        name: string | null;
        username: string | null;
    };
}

const MOCK_STORIES_DATA = [
    {
        id: "s1",
        url: "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=800&q=80",
        type: "IMAGE" as const,
        user: { name: "Sky Garden", username: "skygarden_bali", role: "OWNER" as const },
        createdAt: new Date().toISOString(),
    },
    {
        id: "s2",
        url: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80",
        type: "IMAGE" as const,
        user: { name: "Zodiac Club", username: "zodiac_jakarta", role: "MARKETING" as const },
        createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 mins ago
    },
    {
        id: "s3",
        url: "https://images.unsplash.com/photo-1545128485-c400e7702796?w=800&q=80",
        type: "IMAGE" as const,
        user: { name: "Neon Room", username: "neon_room", role: "USER" as const },
        createdAt: new Date(Date.now() - 120 * 60 * 1000).toISOString(), // 2 hours ago
    }
];

export function HomeClient({
    session,
    canPost,
    remainingPosts,
    initialPosts
}: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    session: any,
    canPost: boolean,
    remainingPosts: number,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    initialPosts: any[]
}) {
    const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
    const [showPremiumModal, setShowPremiumModal] = useState(false);

    return (
        <div className="flex flex-col min-h-screen bg-deep-black w-full pb-20">
            {/* Story Circle Bar - Above Hero Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pt-24 pb-4">
                <HeroStoryBar onStoryClick={(index) => setActiveStoryIndex(index)} />
            </div>

            <HeroSection />

            {/* Main Feed */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-12 mb-12">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-bold text-soft-white flex items-center gap-2">
                        <span className="w-12 h-[1px] bg-gradient-to-r from-transparent to-metallic-gold hidden sm:block" />
                        Trending Now
                        <span className="w-12 h-[1px] bg-gradient-to-l from-transparent to-metallic-gold hidden sm:block" />
                    </h2>

                    <CreatePostButton
                        isLoggedIn={!!session?.user}
                        canPost={canPost}
                        remainingPosts={remainingPosts}
                        tier={session?.user?.subscriptionStatus || "FREE"}
                        userRole={session?.user?.role}
                    />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 justify-items-center">
                    {initialPosts.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))}
                </div>

                {!session?.user && (
                    <div className="py-12 text-center text-gray-500 text-sm">
                        <p>Login to see more exclusive content and experiences.</p>
                    </div>
                )}
            </div>

            {/* Story Viewer Modal */}
            {activeStoryIndex !== null && (
                <StoryViewer
                    stories={MOCK_STORIES_DATA}
                    initialIndex={activeStoryIndex}
                    onClose={() => setActiveStoryIndex(null)}
                />
            )}

            {/* Premium Modal */}
            <PremiumModal 
                isOpen={showPremiumModal} 
                onClose={() => setShowPremiumModal(false)} 
            />

            {/* Footer */}
            <Footer />
        </div>
    );
}
