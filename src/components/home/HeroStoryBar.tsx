"use client";

import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// Gold-themed fallback avatar
const FALLBACK_AVATAR = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='60' height='60' viewBox='0 0 60 60'%3E%3Crect fill='%23121212' width='60' height='60'/%3E%3Ccircle fill='%23D4AF37' cx='30' cy='24' r='12' opacity='0.2'/%3E%3Ccircle fill='%23D4AF37' cx='30' cy='51' r='7' opacity='0.15'/%3E%3C/svg%3E";

const MOCK_STORIES = [
    { id: 1, name: "Sky Garden", isLive: true, image: "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=500&q=80" },
    { id: 2, name: "Zodiac Club", isLive: true, image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=500&q=80" },
    { id: 3, name: "Neon Room", isLive: false, image: "https://images.unsplash.com/photo-1545128485-c400e7702796?w=500&q=80" },
    { id: 4, name: "The Vault", isLive: false, image: "https://images.unsplash.com/photo-1566737236500-c8ac43014a67?w=500&q=80" },
    { id: 5, name: "Oasis Spa", isLive: true, image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=500&q=80" },
    { id: 6, name: "Velvet Lounge", isLive: false, image: "https://images.unsplash.com/photo-1582103287241-2762adac6e15?w=500&q=80" },
];

export function HeroStoryBar({ onStoryClick }: { onStoryClick?: (index: number) => void }) {
    const scrollRef = useRef<HTMLDivElement>(null);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    if (!isMounted) return <div className="h-[120px] w-full" />; // Prevent hydration mismatch

    // Handle missing/404 images with fallback
    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
        e.currentTarget.src = FALLBACK_AVATAR;
    };

    return (
        <div className="w-full py-4 pl-4 overflow-hidden bg-deep-black border-b border-obsidian">
            <motion.div
                ref={scrollRef}
                className="flex space-x-4 cursor-grab active:cursor-grabbing overflow-x-auto pb-4 no-scrollbar"
                drag="x"
                dragConstraints={scrollRef}
            >
                {/* 'Your Story' / Add Story Button */}
                <div className="flex flex-col items-center min-w-[72px] space-y-1">
                    <div className="relative w-[60px] h-[60px] rounded-full border-2 border-dashed border-gray-600 flex items-center justify-center bg-[#121212] hover:border-metallic-gold/50 transition-colors">
                        <span className="text-xl text-gray-400">+</span>
                    </div>
                    <span className="text-xs font-medium text-gray-400">Add Story</span>
                </div>

                {/* Stories from Places */}
                {MOCK_STORIES.map((story, idx) => (
                    <motion.div
                        key={story.id}
                        className="flex flex-col items-center min-w-[72px] space-y-1 cursor-pointer"
                        onClick={() => onStoryClick?.(idx)}
                    >
                        <div
                            className={cn(
                                "relative w-[60px] h-[60px] rounded-full p-[2px] shadow-lg",
                                story.isLive 
                                    ? "bg-gradient-to-tr from-red-600 via-metallic-gold to-red-600 live-pulse-border" 
                                    : "bg-gradient-to-tr from-gray-600 via-gray-500 to-gray-600"
                            )}
                        >
                            <div className="w-full h-full rounded-full bg-deep-black p-[2px]">
                                <img
                                    src={story.image}
                                    alt={story.name}
                                    onError={handleImageError}
                                    className="w-full h-full rounded-full object-cover"
                                />
                            </div>
                            {story.isLive && (
                                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-red-600 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider border border-deep-black animate-pulse">
                                    🔴 Live
                                </div>
                            )}
                        </div>
                        <span className="text-xs font-medium text-soft-white truncate w-16 text-center">
                            {story.name}
                        </span>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
}
