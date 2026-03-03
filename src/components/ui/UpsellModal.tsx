"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Lock, X, Star } from "lucide-react";
import Link from "next/link";

interface UpsellModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    description?: string;
    requiredTier?: "SILVER" | "GOLD" | "PLATINUM";
}

export function UpsellModal({
    isOpen,
    onClose,
    title = "Premium Feature",
    description = "Upgrade your account to access this exclusive feature.",
    requiredTier = "SILVER"
}: UpsellModalProps) {

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                {/* Backdrop */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-black/80 backdrop-blur-sm"
                />

                {/* Modal */}
                <motion.div
                    initial={{ scale: 0.95, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.95, opacity: 0, y: 20 }}
                    className="relative bg-obsidian border border-gray-800 rounded-3xl p-8 max-w-md w-full shadow-[0_0_50px_rgba(212,175,55,0.15)] overflow-hidden"
                >
                    {/* Gold Glow Effect */}
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-metallic-gold/20 blur-[50px] rounded-full pointer-events-none" />

                    <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-white transition-colors">
                        <X className="h-6 w-6" />
                    </button>

                    <div className="text-center mt-4">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-metallic-gold to-yellow-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-yellow-500/20">
                            <Lock className="h-8 w-8 text-deep-black ml-0.5" />
                        </div>

                        <h2 className="text-2xl font-bold mb-3">{title}</h2>
                        <p className="text-gray-400 mb-8">{description}</p>

                        <div className="bg-[#1a1a1a] rounded-2xl p-4 mb-8 text-left border border-gray-800/50">
                            <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Requires</h4>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-metallic-gold/10 flex items-center justify-center">
                                    <Star className="h-5 w-5 text-metallic-gold fill-current" />
                                </div>
                                <div>
                                    <p className="font-bold text-metallic-gold capitalize">{requiredTier.toLowerCase()} Tier</p>
                                    <p className="text-xs text-gray-400">or higher</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <Link href="/pricing" onClick={onClose} className="block w-full py-3.5 bg-gradient-to-r from-metallic-gold to-yellow-600 text-deep-black font-bold rounded-xl hover:opacity-90 transition-opacity">
                                View Premium Plans
                            </Link>
                            <button onClick={onClose} className="w-full py-3 text-sm font-medium text-gray-400 hover:text-white transition-colors">
                                Maybe Later
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
