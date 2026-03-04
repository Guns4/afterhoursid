"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { CreditCard, Bookmark, Settings, User, Save, Camera, ImagePlus, Lock, Sparkles } from "lucide-react";
import { UpsellModal } from "@/components/ui/UpsellModal";
import { updateProfile } from "@/lib/actions/user-actions";

interface GuestDashboardClientProps {
    user: {
        id: string;
        name: string | null;
        username: string | null;
        bio: string | null;
        jobTitle: string | null;
        phoneNumber: string | null;
        image: string | null;
        subscriptionStatus: string;
        role: string;
        lastStoryAt: Date | null;
        posts: any[];
        subscriptions: any[];
        showPhoneOnProfile: boolean;
    }
}

export default function GuestDashboardClient({ user }: GuestDashboardClientProps) {
    const [isUpsellOpen, setIsUpsellOpen] = useState(false);
    const [upsellConfig, setUpsellConfig] = useState({ title: "", description: "", tier: "SILVER" as "SILVER" | "GOLD" | "PLATINUM" });
    const [isEditing, setIsEditing] = useState(false);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Calculate story availability (1 story per 24 hours for FREE)
    const canPostStory = user.subscriptionStatus !== "FREE" || 
        !user.lastStoryAt || 
        (Date.now() - new Date(user.lastStoryAt).getTime()) > 24 * 60 * 60 * 1000;

    // Calculate countdown time for story
    const getStoryCountdown = () => {
        if (!user.lastStoryAt || canPostStory) return null;
        const diff = Date.now() - new Date(user.lastStoryAt).getTime();
        const remaining = 24 * 60 * 60 * 1000 - diff;
        const hours = Math.floor(remaining / (1000 * 60 * 60));
        const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
        return { hours, minutes, remaining };
    };
    const storyCountdown = getStoryCountdown();

    // Calculate feed posts
    const feedPosts = user.posts.filter((p: any) => p.type === "FEED");
    const feedLimit = user.subscriptionStatus === "FREE" ? 3 : Infinity;
    const canPostFeed = user.subscriptionStatus !== "FREE" || feedPosts.length < 3;
    const feedProgress = (feedPosts.length / 3) * 100;

    // Mock saved places data
    const savedPlaces = [
        { id: 1, name: "Sky Garden Club", location: "SCBD, Jakarta", image: "https://images.unsplash.com/photo-1545128485-c400e7702796?w=300&q=80" },
        { id: 2, name: "Tropical Beach Club", location: "Seminyak, Bali", image: "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=300&q=80" },
        { id: 3, name: "Executive Wellness Spa", location: "Kuningan, Jakarta", image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=300&q=80" },
        { id: 4, name: "Zodiac Lounge", location: "Senopati, Jakarta", image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&q=80" },
    ];

    const handlePremiumClick = (feature: string, tier: "SILVER" | "GOLD" | "PLATINUM" = "SILVER") => {
        setUpsellConfig({
            title: `Unlock ${feature}`,
            description: `Upgrade your account to instantly access ${feature.toLowerCase()} and other exclusive perks.`,
            tier
        });
        setIsUpsellOpen(true);
    };

    // Form state for profile editing
    const [formData, setFormData] = useState({
        name: user.name || "",
        bio: user.bio || "",
        jobTitle: user.jobTitle || "",
        phoneNumber: user.phoneNumber || "",
        showPhoneOnProfile: user.showPhoneOnProfile,
    });
    const [isSaving, setIsSaving] = useState(false);

    const handleSaveProfile = async () => {
        setIsSaving(true);
        const result = await updateProfile(formData);
        setIsSaving(false);
        if (result.success) {
            setIsEditing(false);
        } else {
            alert(result.error);
        }
    };

    if (!isMounted) return <div className="min-h-screen bg-deep-black" />;

    return (
        <div className="min-h-screen bg-deep-black text-soft-white w-full pb-20">
            {/* Header Profil Ringkas */}
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-obsidian border-b border-white/5 px-6 py-8 pt-24"
            >
                <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center gap-6">
                    {/* Foto Profil - Lingkaran dengan Border Emas */}
                    <div className="w-24 h-24 rounded-full p-[3px] bg-gradient-to-tr from-metallic-gold via-yellow-400 to-metallic-gold shadow-[0_0_20px_rgba(212,175,55,0.3)]">
                        <div className="w-full h-full rounded-full bg-obsidian overflow-hidden flex items-center justify-center">
                            {user.image ? (
                                <img src={user.image} alt={user.name || "User"} className="w-full h-full object-cover" />
                            ) : (
                                <User className="h-10 w-10 text-metallic-gold" />
                            )}
                        </div>
                    </div>

                    {/* Nama & Username */}
                    <div className="text-center sm:text-left flex-1">
                        <h1 className="text-2xl font-extrabold text-soft-white">{user.name || "Guest User"}</h1>
                        <p className="text-metallic-gold font-medium">@{user.username || user.id.substring(0, 8)}</p>
                    </div>

                    {/* Badge Status Langganan */}
                    <div className={`px-4 py-2 rounded-full border ${user.subscriptionStatus === 'FREE' ? 'border-gray-700 bg-gray-900/50' : 'border-metallic-gold bg-metallic-gold/10'} backdrop-blur-md relative overflow-hidden`}>
                        {/* Gold shimmer effect for premium users */}
                        {user.subscriptionStatus !== 'FREE' && (
                            <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-200/20 to-transparent animate-[shimmer_3s_infinite]" />
                        )}
                        <span className={`relative z-10 text-xs font-bold uppercase tracking-widest ${user.subscriptionStatus === 'FREE' ? 'text-gray-400' : 'text-metallic-gold'}`}>
                            {user.subscriptionStatus === 'FREE' ? 'Free Member' : `${user.subscriptionStatus} Member`}
                        </span>
                    </div>

                    {/* Quick Profile Edit Button if data incomplete */}
                    {(!user.phoneNumber || !user.jobTitle) && (
                        <button 
                            onClick={() => handlePremiumClick("Complete Profile", "SILVER")}
                            className="absolute bottom-4 right-4 p-2 rounded-full bg-metallic-gold/20 border border-metallic-gold/30 text-metallic-gold hover:bg-metallic-gold/30 transition-colors"
                            title="Lengkapi profil Anda"
                        >
                            <Settings className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </motion.div>

            <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
                {/* Statistik Postingan - Grid 3 Kolom */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                >
                    {/* Card 1: Sisa Story Hari Ini */}
                    <div className="glass-card rounded-2xl p-6 border-t-2 border-t-metallic-gold/50">
                        <h3 className="text-metallic-gold text-xs font-semibold uppercase tracking-wider mb-3">Kuota Story</h3>
                        <div className="flex items-end justify-between">
                            <span className="text-3xl font-bold text-soft-white">
                                {canPostStory ? "1/1" : "0/1"}
                            </span>
                            <span className="text-xs text-gray-400 mb-1">
                                {canPostStory ? "Tersedia sekarang" : storyCountdown ? `${storyCountdown.hours}j ${storyCountdown.minutes}m` : "Tersedia besok"}
                            </span>
                        </div>
                        {/* Progress Bar */}
                        <div className="w-full bg-gray-800 h-1.5 rounded-full mt-4 overflow-hidden">
                            <div 
                                className={`h-1.5 rounded-full transition-all duration-500 ${canPostStory ? 'bg-metallic-gold' : 'bg-gray-600'}`}
                                style={{ width: canPostStory ? '100%' : '0%' }}
                            />
                        </div>
                    </div>

                    {/* Card 2: Total Postingan Feed */}
                    <div className="glass-card rounded-2xl p-6 border-t-2 border-t-metallic-gold/50">
                        <h3 className="text-metallic-gold text-xs font-semibold uppercase tracking-wider mb-3">Kuota Postingan</h3>
                        <div className="flex items-end justify-between">
                            <span className="text-3xl font-bold text-soft-white">
                                {feedPosts.length}/3
                            </span>
                            <span className="text-xs text-gray-400 mb-1">
                                {canPostFeed ? "Siap posting!" : "Limit tercapai"}
                            </span>
                        </div>
                        {/* Progress Bar - Glow when full */}
                        <div className="w-full bg-gray-800 h-1.5 rounded-full mt-4 overflow-hidden">
                            <div 
                                className={`h-1.5 rounded-full transition-all duration-500 ${
                                    feedPosts.length >= 3 
                                        ? 'bg-metallic-gold shadow-[0_0_10px_rgba(212,175,55,0.8)]' 
                                        : 'bg-metallic-gold'
                                }`}
                                style={{ width: `${feedProgress}%` }}
                            />
                        </div>
                    </div>

                    {/* Card 3: Status Akun */}
                    <div className="glass-card rounded-2xl p-6 border-t-2 border-t-metallic-gold/50">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 rounded-xl bg-metallic-gold/10">
                                <Sparkles className="h-5 w-5 text-metallic-gold" />
                            </div>
                            <span className="text-sm text-gray-400">Status Akun</span>
                        </div>
                        <div className="text-2xl font-black text-metallic-gold capitalize">
                            {user.subscriptionStatus}
                        </div>
                        <p className="text-xs text-gray-500 mt-2">
                            {user.subscriptionStatus === 'FREE' ? 'Gratis selamanya' : 'Akses premium aktif'}
                        </p>
                    </div>
                </motion.div>

                {/* Quick Action Buttons */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                    {/* Posting Story Button */}
                    <button
                        disabled={!canPostStory}
                        onClick={() => !canPostStory && handlePremiumClick("Unlimited Stories", "SILVER")}
                        className={`relative overflow-hidden rounded-2xl p-6 transition-all group ${
                            canPostStory 
                                ? "bg-gradient-to-r from-metallic-gold to-yellow-600 hover:scale-[1.02] shadow-[0_0_20px_rgba(212,175,55,0.3)]"
                                : "bg-gray-800/50 border border-gray-700 grayscale cursor-not-allowed"
                        }`}
                    >
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl ${canPostStory ? "bg-deep-black" : "bg-gray-700"}`}>
                                {canPostStory ? <Camera className="h-6 w-6 text-metallic-gold" /> : <Lock className="h-6 w-6 text-gray-500" />}
                            </div>
                            <div className="text-left">
                                <h3 className={`font-bold text-lg ${canPostStory ? "text-deep-black" : "text-gray-500"}`}>
                                    📸 Posting Story
                                </h3>
                                <p className={`text-sm ${canPostStory ? "text-deep-black/70" : "text-gray-500"}`}>
                                    {canPostStory ? "Bagikan momen terkini" : "Limit tercapai"}
                                </p>
                            </div>
                        </div>
                    </button>

                    {/* Tambah Postingan Button */}
                    <button
                        disabled={!canPostFeed}
                        onClick={() => !canPostFeed && handlePremiumClick("Unlimited Posts", "SILVER")}
                        className={`relative overflow-hidden rounded-2xl p-6 transition-all group ${
                            canPostFeed 
                                ? "bg-gradient-to-r from-metallic-gold to-yellow-600 hover:scale-[1.02] shadow-[0_0_20px_rgba(212,175,55,0.3)]"
                                : "bg-gray-800/50 border border-gray-700 grayscale cursor-not-allowed"
                        }`}
                    >
                        <div className="flex items-center gap-4">
                            <div className={`p-3 rounded-xl ${canPostFeed ? "bg-deep-black" : "bg-gray-700"}`}>
                                {canPostFeed ? <ImagePlus className="h-6 w-6 text-metallic-gold" /> : <Lock className="h-6 w-6 text-gray-500" />}
                            </div>
                            <div className="text-left">
                                <h3 className={`font-bold text-lg ${canPostFeed ? "text-deep-black" : "text-gray-500"}`}>
                                    🖼️ Tambah Postingan
                                </h3>
                                <p className={`text-sm ${canPostFeed ? "text-deep-black/70" : "text-gray-500"}`}>
                                    {canPostFeed ? "Tambah ke feed kamu" : "Limit tercapai"}
                                </p>
                            </div>
                        </div>
                    </button>
                </motion.div>

                {/* Section Tempat Favorit - Horizontal Scroll */}
                <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-soft-white">Tempat Favorit</h2>
                        <button className="text-sm text-metallic-gold hover:text-yellow-400 transition-colors">
                            Lihat Semua →
                        </button>
                    </div>
                    <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                        {savedPlaces.map((place) => (
                            <div 
                                key={place.id} 
                                className="flex-shrink-0 w-48 bg-obsidian rounded-xl border border-white/10 overflow-hidden group cursor-pointer hover:border-metallic-gold/30 transition-colors"
                            >
                                <div className="h-24 relative overflow-hidden">
                                    <img 
                                        src={place.image} 
                                        alt={place.name} 
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 to-transparent" />
                                </div>
                                <div className="p-3">
                                    <h3 className="text-sm font-bold text-soft-white truncate">{place.name}</h3>
                                    <p className="text-xs text-gray-500 truncate">{place.location}</p>
                                </div>
                            </div>
                        ))}
                        {/* Add more placeholder */}
                        <div className="flex-shrink-0 w-48 h-40 rounded-xl border-2 border-dashed border-gray-700 flex items-center justify-center group cursor-pointer hover:border-metallic-gold/50 transition-colors">
                            <div className="text-center">
                                <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center mx-auto mb-2 group-hover:bg-metallic-gold/20 transition-colors">
                                    <span className="text-xl text-gray-500 group-hover:text-metallic-gold">+</span>
                                </div>
                                <p className="text-xs text-gray-500">Tambah Tempat</p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Premium Upsell Banner */}
                {user.subscriptionStatus === 'FREE' && (
                    <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-metallic-gold/10 to-yellow-500/10 border border-metallic-gold/30 p-6"
                    >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-metallic-gold/10 blur-[60px] rounded-full" />
                        <div className="relative flex flex-col sm:flex-row items-center justify-between gap-4">
                            <div className="text-center sm:text-left">
                                <h3 className="text-lg font-bold text-metallic-gold">
                                    Ingin posting tanpa batas?
                                </h3>
                                <p className="text-sm text-gray-400">
                                    Upgrade ke Silver hanya <span className="text-soft-white font-bold">Rp 29rb/bulan</span>
                                </p>
                            </div>
                            <button
                                onClick={() => handlePremiumClick("Unlimited Posts & Stories", "SILVER")}
                                className="px-6 py-3 bg-gradient-to-r from-metallic-gold to-yellow-600 text-deep-black font-bold rounded-xl hover:scale-105 transition-transform shadow-lg"
                            >
                                Upgrade Sekarang
                            </button>
                        </div>
                    </motion.div>
                )}
            </div>

            <UpsellModal
                isOpen={isUpsellOpen}
                onClose={() => setIsUpsellOpen(false)}
                title={upsellConfig.title}
                description={upsellConfig.description}
                requiredTier={upsellConfig.tier}
            />
        </div>
    );
}
