"use client";

import { motion } from "framer-motion";
import { User, Mail, Briefcase, Phone, MapPin, Globe, CreditCard, Bookmark, Settings, Edit3, LogOut, Sparkles, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { signOut } from "next-auth/react";

interface UserDashboardClientProps {
    user: any;
}

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.3
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } }
};

export default function UserDashboardClient({ user }: UserDashboardClientProps) {
    const [isEditing, setIsEditing] = useState(false);

    const savedPlaces = [
        { name: "Sky Garden Club", image: "https://images.unsplash.com/photo-1545128485-c400e7702796?w=400&q=80", type: "Nightclub" },
        { name: "Oasis Spa", image: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&q=80", type: "Wellness" }
    ];

    return (
        <div className="min-h-screen bg-deep-black text-soft-white p-6 md:p-12 w-full max-w-7xl mx-auto pt-32 pb-24">

            {/* Header / Intro Section */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8 relative"
            >
                <div className="flex items-center gap-6">
                    <motion.div
                        whileHover={{ rotate: 5, scale: 1.05 }}
                        className="w-24 h-24 md:w-32 md:h-32 rounded-3xl bg-gradient-to-br from-metallic-gold via-yellow-200 to-metallic-gold p-[2px] shadow-[0_20px_40px_rgba(212,175,55,0.2)]"
                    >
                        <div className="w-full h-full rounded-[1.4rem] bg-deep-black flex items-center justify-center overflow-hidden border-4 border-deep-black">
                            {user.image ? (
                                <img src={user.image} className="w-full h-full object-cover" alt="" />
                            ) : (
                                <User className="h-12 w-12 text-metallic-gold/50" />
                            )}
                        </div>
                    </motion.div>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-4xl md:text-5xl font-black tracking-tighter">
                                {user.name?.split(' ')[0]} <span className="text-luxury-gradient">Exclusive</span>
                            </h1>
                            {user.subscriptionStatus !== "FREE" && (
                                <span className="p-1 px-3 bg-metallic-gold/10 border border-metallic-gold/30 rounded-full text-[10px] font-black text-metallic-gold uppercase tracking-widest relative overflow-hidden">
                                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-200/20 to-transparent animate-[shimmer_3s_infinite]" />
                                    <span className="relative z-10">{user.subscriptionStatus} Member</span>
                                </span>
                            )}
                        </div>
                        <p className="text-gray-500 mt-2 font-medium flex items-center gap-2">
                            <ShieldCheck className="h-4 w-4 text-metallic-gold" /> Member since {new Date(user.createdAt || Date.now()).getFullYear()}
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsEditing(!isEditing)}
                        className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all text-gray-400 hover:text-soft-white group"
                        title="Settings"
                    >
                        <Settings className="h-5 w-5 group-hover:rotate-45 transition-transform duration-500" />
                    </button>
                    <button
                        onClick={() => signOut()}
                        className="px-8 py-4 bg-red-500/10 border border-red-500/20 text-red-500 font-bold rounded-2xl hover:bg-red-500 hover:text-white transition-all flex items-center gap-2 shadow-xl shadow-red-500/5 group"
                    >
                        <LogOut className="h-5 w-5 group-hover:-translate-x-1 transition-transform" /> Sign Out
                    </button>
                </div>
            </motion.div>

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 lg:grid-cols-3 gap-10"
            >
                {/* Profile Information Card - Glassmorphism */}
                <motion.div variants={itemVariants} className="lg:col-span-1 space-y-6">
                    <div className="glass-card rounded-[2.5rem] p-8 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-metallic-gold/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-150 transition-transform duration-700"></div>

                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-xl font-bold flex items-center gap-3">
                                <Sparkles className="h-5 w-5 text-metallic-gold" /> Personal Identity
                            </h3>
                            <button className="text-[10px] font-black uppercase tracking-widest text-metallic-gold hover:underline">Edit Info</button>
                        </div>

                        <div className="space-y-6">
                            <div className="flex items-center gap-4 group/item">
                                <div className="p-3 bg-white/5 rounded-2xl border border-white/5 text-gray-400 group-hover/item:text-metallic-gold group-hover/item:bg-metallic-gold/10 transition-all">
                                    <Mail className="h-5 w-5" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Email Address</span>
                                    <span className="font-bold">{user.email || "Not Provided"}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 group/item">
                                <div className="p-3 bg-white/5 rounded-2xl border border-white/5 text-gray-400 group-hover/item:text-metallic-gold group-hover/item:bg-metallic-gold/10 transition-all">
                                    <Briefcase className="h-5 w-5" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Occupation</span>
                                    <span className="font-bold">{user.jobTitle || "Not Provided"}</span>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 group/item">
                                <div className="p-3 bg-white/5 rounded-2xl border border-white/5 text-gray-400 group-hover/item:text-metallic-gold group-hover/item:bg-metallic-gold/10 transition-all">
                                    <Phone className="h-5 w-5" />
                                </div>
                                <div className="flex flex-col">
                                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Mobile Contact</span>
                                    <span className="font-bold">{user.phoneNumber || "Not Provided"}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Subscription Tier Card */}
                    <div className="glass-gold-card rounded-[2.5rem] p-8 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-metallic-gold/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                        <h3 className="text-xl font-bold mb-6 flex items-center gap-3 relative z-10">
                            <CreditCard className="h-5 w-5 text-metallic-gold" /> Membership Tier
                        </h3>
                        <div className="p-6 rounded-3xl bg-black/40 border border-white/5 relative z-10 mb-6">
                            <span className="text-sm font-medium text-gray-400">Current Plan</span>
                            <h4 className="text-3xl font-black text-luxury-gradient mt-1">{user.subscriptionStatus || "FREE"}</h4>
                            <p className="text-xs text-gray-500 mt-2">Access to standard features and content.</p>
                        </div>
                        <button className="w-full py-4 bg-metallic-gold text-deep-black font-black rounded-2xl shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all relative z-10">
                            Explore Upgrades
                        </button>
                    </div>
                </motion.div>

                {/* Content Area - Saved Places & Bio */}
                <motion.div variants={itemVariants} className="lg:col-span-2 space-y-10">

                    {/* Public Bio Section */}
                    <div className="glass-card rounded-[2.5rem] p-10">
                        <h3 className="text-xl font-bold mb-6 flex items-center gap-3">
                            <Globe className="h-5 w-5 text-metallic-gold" /> Public Profile Bio
                        </h3>
                        <div className="p-8 rounded-[2rem] bg-black/20 border border-white/5 min-h-[140px] text-gray-400 font-medium leading-relaxed italic">
                            "{user.bio || "Crafting experiences and chasing the night vibe. Jakarta is my playground."}"
                        </div>
                    </div>

                    {/* Saved Venues Section */}
                    <div className="space-y-6">
                        <div className="flex items-center justify-between px-4">
                            <h3 className="text-2xl font-bold flex items-center gap-3">
                                <Bookmark className="h-6 w-6 text-metallic-gold" /> Saved Experiences
                            </h3>
                            <button className="text-xs font-bold text-gray-500 hover:text-soft-white transition-colors">View All</button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {savedPlaces.map((place, idx) => (
                                <motion.div
                                    key={idx}
                                    whileHover={{ y: -10 }}
                                    className="group relative h-64 rounded-[2rem] overflow-hidden border border-white/5 shadow-2xl"
                                >
                                    <img src={place.image} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" alt="" />
                                    <div className="absolute inset-0 bg-gradient-to-t from-deep-black via-deep-black/20 to-transparent"></div>
                                    <div className="absolute bottom-6 left-6 right-6">
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-metallic-gold opacity-80 mb-1 block">
                                                    {place.type}
                                                </span>
                                                <h4 className="text-xl font-bold text-soft-white">{place.name}</h4>
                                            </div>
                                            <div className="p-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-soft-white group-hover:bg-metallic-gold group-hover:text-deep-black transition-all">
                                                <MapPin className="h-5 w-5" />
                                            </div>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}

                            <motion.button
                                whileHover={{ scale: 0.98 }}
                                className="h-64 rounded-[2rem] border-2 border-dashed border-white/10 bg-white/[0.01] flex flex-col items-center justify-center gap-3 group hover:border-metallic-gold/50 hover:bg-white/[0.03] transition-all"
                            >
                                <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-metallic-gold group-hover:text-deep-black transition-all">
                                    <Edit3 className="h-5 w-5" />
                                </div>
                                <span className="font-bold text-gray-500 group-hover:text-soft-white">Discover More Places</span>
                            </motion.button>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </div>
    );
}
