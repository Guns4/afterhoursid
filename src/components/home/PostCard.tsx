"use client";

import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Heart, MessageCircle, Share2, MapPin, Sparkles, Flag } from "lucide-react";
import { cn } from "@/lib/utils";
import { reportPost } from "@/lib/actions/moderation-actions";
import { useState } from "react";

// Gold-themed fallback avatar
const FALLBACK_AVATAR = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect fill='%23121212' width='100' height='100'/%3E%3Ccircle fill='%23D4AF37' cx='50' cy='40' r='20' opacity='0.2'/%3E%3Ccircle fill='%23D4AF37' cx='50' cy='85' r='12' opacity='0.15'/%3E%3C/svg%3E";

interface PostCardProps {
    post: {
        id: string;
        placeName: string;
        location: string;
        imageUrl: string;
        likes: number;
        caption: string;
    };
}

export function PostCard({ post }: PostCardProps) {
    const x = useMotionValue(0);
    const y = useMotionValue(0);

    const mouseXSpring = useSpring(x);
    const mouseYSpring = useSpring(y);

    const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["7deg", "-7deg"]);
    const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-7deg", "7deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const xPct = mouseX / width - 0.5;
        const yPct = mouseY / height - 0.5;

        x.set(xPct);
        y.set(yPct);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    // Handle missing/404 images with fallback
    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
        e.currentTarget.src = FALLBACK_AVATAR;
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
                rotateX,
                rotateY,
                transformStyle: "preserve-3d",
            }}
            className="relative bg-obsidian rounded-[2rem] overflow-hidden border border-white/5 hover:border-metallic-gold/40 transition-colors group shadow-2xl max-w-sm mx-auto w-full group cursor-pointer"
        >
            {/* 9:16 Aspect Ratio Image Container */}
            <div
                style={{ transform: "translateZ(50px)" }}
                className="relative aspect-[9/16] w-full overflow-hidden bg-deep-black"
            >
                <motion.img
                    src={post.imageUrl}
                    alt={post.placeName}
                    whileHover={{ scale: 1.1 }}
                    transition={{ duration: 0.7, ease: "circOut" }}
                    className="w-full h-full object-cover"
                />

                {/* Overlay Gradients */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-transparent to-black/90" />

                {/* Content Overlay */}
                <div className="absolute inset-0 p-6 flex flex-col justify-between" style={{ transform: "translateZ(75px)" }}>
                    {/* Header Info */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-metallic-gold to-yellow-600 p-[1px] shadow-lg">
                                <div className="w-full h-full rounded-[0.9rem] bg-deep-black overflow-hidden relative">
                                    <img
                                        src={`https://ui-avatars.com/api/?name=${post.placeName.charAt(0)}&background=121212&color=D4AF37`}
                                        alt=""
                                        onError={handleImageError}
                                        className="object-cover w-full h-full"
                                    />
                                </div>
                            </div>
                            <div>
                                <h4 className="text-soft-white font-black text-base tracking-tight drop-shadow-xl flex items-center gap-2">
                                    {post.placeName}
                                    <Sparkles className="h-3 w-3 text-metallic-gold animate-pulse" />
                                </h4>
                                <div className="flex items-center text-[10px] font-black text-gray-300 uppercase tracking-widest opacity-80">
                                    <MapPin className="h-3 w-3 mr-1 text-metallic-gold" />
                                    {post.location}
                                </div>
                            </div>
                        </div>

                        {/* Report Button */}
                        <button
                            onClick={async () => {
                                const result = await reportPost(post.id);
                                if (result.success) {
                                    alert('Laporan terkirim. Terima kasih atas laporan Anda!');
                                }
                            }}
                            className="p-2 rounded-full bg-black/50 text-gray-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                            title="Laporkan konten ini"
                        >
                            <Flag className="h-4 w-4" />
                        </button>
                    </div>

                    {/* Bottom Info & CTA */}
                    <div className="flex flex-col gap-5">
                        <p className="text-sm text-gray-200 font-medium line-clamp-3 leading-relaxed drop-shadow-lg italic">
                            "{post.caption}"
                        </p>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-5 text-soft-white/70">
                                <motion.button
                                    whileHover={{ scale: 1.2, color: "#ef4444" }}
                                    className="flex items-center gap-2 transition-colors"
                                >
                                    <Heart className="h-6 w-6" /> <span className="text-xs font-black">{post.likes}</span>
                                </motion.button>
                                <motion.button whileHover={{ scale: 1.2, color: "#3b82f6" }} className="transition-colors">
                                    <MessageCircle className="h-6 w-6" />
                                </motion.button>
                            </div>

                            <motion.button
                                whileHover={{ scale: 1.05, boxShadow: "0 0 20px rgba(212,175,55,0.4)" }}
                                whileTap={{ scale: 0.95 }}
                                className="bg-metallic-gold text-deep-black font-black px-6 py-2.5 rounded-xl text-xs uppercase tracking-widest shadow-xl transition-all"
                            >
                                Book Now
                            </motion.button>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
}
