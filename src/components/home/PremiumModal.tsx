"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Crown, Sparkles, Check, Zap } from "lucide-react";
import { useEffect, useState } from "react";

interface PremiumModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function PremiumModal({ isOpen, onClose }: PremiumModalProps) {
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Auto-show modal after 5 seconds if not dismissed
    useEffect(() => {
        if (isMounted && !isOpen) {
            const timer = setTimeout(() => {
                // Don't auto-show for now
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [isMounted, isOpen]);

    if (!isMounted) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="fixed inset-0 flex items-center justify-center z-50 p-4"
                    >
                        <div 
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-2xl bg-gradient-to-br from-[#121212] to-[#0a0a0a] rounded-3xl border border-metallic-gold/30 shadow-[0_0_60px_rgba(212,175,55,0.15)] overflow-hidden"
                        >
                            {/* Gold glow effect */}
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-32 bg-metallic-gold/10 blur-[60px]" />

                            {/* Close button */}
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors"
                            >
                                <X className="h-5 w-5 text-gray-400" />
                            </button>

                            {/* Header */}
                            <div className="relative pt-8 pb-6 px-8 text-center">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-metallic-gold to-yellow-500 mb-4 shadow-lg">
                                    <Crown className="h-8 w-8 text-deep-black" />
                                </div>
                                <h2 className="text-3xl font-black text-soft-white tracking-tight">
                                    Upgrade to <span className="text-transparent bg-clip-text bg-gradient-to-r from-metallic-gold via-yellow-400 to-metallic-gold">Premium</span>
                                </h2>
                                <p className="text-gray-400 mt-2 text-sm">
                                   解锁无限可能，体验极致夜生活
                                </p>
                            </div>

                            {/* Content */}
                            <div className="px-8 pb-8">
                                <div className="grid md:grid-cols-2 gap-4">
                                    {/* Free Plan */}
                                    <div className="bg-white/5 rounded-2xl p-6 border border-white/10">
                                        <h3 className="text-lg font-bold text-soft-white mb-4 flex items-center gap-2">
                                            <Zap className="h-5 w-5 text-gray-400" />
                                            Free
                                        </h3>
                                        <ul className="space-y-3">
                                            {[
                                                "Browse venues",
                                                "View 10 posts/day",
                                                "Basic search",
                                                "Save favorites"
                                            ].map((feature, i) => (
                                                <li key={i} className="flex items-center gap-2 text-sm text-gray-300">
                                                    <div className="w-4 h-4 rounded-full bg-gray-600 flex items-center justify-center">
                                                        <span className="text-[10px]">×</span>
                                                    </div>
                                                    {feature}
                                                </li>
                                            ))}
                                        </ul>
                                        <div className="mt-6 pt-4 border-t border-white/10">
                                            <span className="text-2xl font-black text-soft-white">FREE</span>
                                        </div>
                                    </div>

                                    {/* Silver Plan */}
                                    <div className="relative bg-gradient-to-br from-metallic-gold/10 to-yellow-500/5 rounded-2xl p-6 border border-metallic-gold/30">
                                        {/* Badge */}
                                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-metallic-gold to-yellow-500 rounded-full">
                                            <span className="text-xs font-black text-deep-black uppercase tracking-wider">Most Popular</span>
                                        </div>

                                        <h3 className="text-lg font-bold text-metallic-gold mb-4 flex items-center gap-2">
                                            <Sparkles className="h-5 w-5" />
                                            Silver
                                        </h3>
                                        <ul className="space-y-3">
                                            {[
                                                "Everything in Free",
                                                "Unlimited posts",
                                                "Priority listing",
                                                "Verified badge",
                                                "Analytics dashboard",
                                                "Custom profile"
                                            ].map((feature, i) => (
                                                <li key={i} className="flex items-center gap-2 text-sm text-soft-white">
                                                    <div className="w-4 h-4 rounded-full bg-metallic-gold flex items-center justify-center">
                                                        <Check className="h-3 w-3 text-deep-black" />
                                                    </div>
                                                    {feature}
                                                </li>
                                            ))}
                                        </ul>
                                        <div className="mt-6 pt-4 border-t border-metallic-gold/20">
                                            <span className="text-2xl font-black text-metallic-gold">Rp 99.000</span>
                                            <span className="text-gray-400 text-sm">/bulan</span>
                                        </div>
                                    </div>
                                </div>

                                {/* CTA Button */}
                                <motion.button
                                    whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(212,175,55,0.4)" }}
                                    whileTap={{ scale: 0.98 }}
                                    className="w-full mt-6 py-4 bg-gradient-to-r from-metallic-gold via-yellow-500 to-metallic-gold bg-size-200 text-deep-black font-black text-lg rounded-2xl uppercase tracking-widest gold-gleam"
                                >
                                    Upgrade Now
                                </motion.button>

                                <p className="text-center text-gray-500 text-xs mt-3">
                                    7 hari uang kembali • Batalkan kapan saja
                                </p>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
