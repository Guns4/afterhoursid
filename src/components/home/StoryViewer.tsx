"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { X, ChevronLeft, ChevronRight, MessageCircle, Sparkles } from "lucide-react";
import { motion, AnimatePresence, useMotionValue, useTransform } from "framer-motion";

interface Story {
    id: string;
    url: string;
    type: "IMAGE" | "VIDEO";
    user: {
        name: string;
        username: string;
        role: "USER" | "MARKETING" | "OWNER" | "ADMIN";
        avatar?: string;
    };
    createdAt: string;
}

interface StoryViewerProps {
    stories: Story[];
    initialIndex?: number;
    onClose: () => void;
}

export function StoryViewer({ stories, initialIndex = 0, onClose }: StoryViewerProps) {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const [progress, setProgress] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    const dragX = useMotionValue(0);
    const backgroundOpacity = useTransform(dragX, [-200, 0, 200], [0.5, 0.95, 0.5]);

    const currentStory = stories[currentIndex];

    // "Live Now" check: created in last 60 minutes
    const isLiveNow = (createdAt: string) => {
        const createdDate = new Date(createdAt);
        const now = new Date();
        const diffInMinutes = (now.getTime() - createdDate.getTime()) / (1000 * 60);
        return diffInMinutes < 60;
    };

    const handleNext = useCallback(() => {
        if (currentIndex < stories.length - 1) {
            setCurrentIndex((prev) => prev + 1);
            setProgress(0);
        } else {
            onClose();
        }
    }, [currentIndex, stories.length, onClose]);

    const handlePrev = useCallback(() => {
        if (currentIndex > 0) {
            setCurrentIndex((prev) => prev - 1);
            setProgress(0);
        }
    }, [currentIndex]);

    useEffect(() => {
        if (isPaused) return;

        const duration = 5000; // 5 seconds per story
        const interval = 30; // higher frequency for smoother bars
        const step = (interval / duration) * 100;

        const timer = setInterval(() => {
            setProgress((prev) => {
                if (prev >= 100) {
                    handleNext();
                    return 0;
                }
                return prev + step;
            });
        }, interval);

        return () => clearInterval(timer);
    }, [currentIndex, handleNext, isPaused]);

    const handleDragEnd = (_: any, info: any) => {
        const threshold = 100;
        if (info.offset.x < -threshold) {
            handleNext();
        } else if (info.offset.x > threshold) {
            handlePrev();
        }
    };

    return (
        <motion.div
            style={{ backgroundColor: `rgba(0, 0, 0, ${backgroundOpacity.get()})` }}
            className="fixed inset-0 z-[100] flex items-center justify-center backdrop-blur-3xl overflow-hidden touch-none select-none p-4"
        >
            <motion.div
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                onDragEnd={handleDragEnd}
                initial={{ opacity: 0, scale: 0.9, y: 40 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 40 }}
                onPointerDown={() => setIsPaused(true)}
                onPointerUp={() => setIsPaused(false)}
                className="relative w-full max-w-[450px] aspect-[9/16] bg-deep-black rounded-[3rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.8)] border border-white/10 mx-auto cursor-grab active:cursor-grabbing"
            >
                {/* Progress Bars */}
                <div className="absolute top-8 left-8 right-8 z-[60] flex gap-1.5">
                    {stories.map((_, index) => (
                        <div key={index} className="flex-1 h-[2px] bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
                            {index === currentIndex && (
                                <motion.div
                                    className="h-full bg-metallic-gold"
                                    initial={{ width: 0 }}
                                    animate={{ width: `${progress}%` }}
                                    transition={{ duration: 0.03, ease: "linear" }}
                                />
                            )}
                            {index < currentIndex && (
                                <div className="h-full bg-white/100" />
                            )}
                        </div>
                    ))}
                </div>

                {/* Header Overlay */}
                <div className="absolute top-12 left-8 right-8 z-[60] flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-metallic-gold via-yellow-300 to-metallic-gold p-[1px] shadow-lg">
                            <div className="w-full h-full rounded-[0.9rem] bg-deep-black flex items-center justify-center overflow-hidden border-2 border-deep-black">
                                {currentStory.user.avatar ? (
                                    <img src={currentStory.user.avatar} className="w-full h-full object-cover" alt="" />
                                ) : (
                                    <span className="text-base font-black text-metallic-gold">
                                        {currentStory.user.username[0].toUpperCase()}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-base font-black text-soft-white tracking-tight flex items-center gap-2">
                                {currentStory.user.username}
                                {isLiveNow(currentStory.createdAt) && (
                                    <span className="relative bg-gradient-to-r from-amber-400 to-yellow-500 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase tracking-tighter shadow-lg animate-pulse overflow-hidden">
                                        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent animate-[shimmer_1.5s_infinite]" />
                                        <span className="relative z-10 text-black">LIVE</span>
                                    </span>
                                )}
                            </span>
                            <span className="text-[10px] text-white/40 font-black uppercase tracking-[0.2em]">
                                {currentStory.user.role}
                            </span>
                        </div>
                    </div>
                    <motion.button
                        whileHover={{ rotate: 90 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => { e.stopPropagation(); onClose(); }}
                        className="p-3 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/5 text-white/60 hover:text-white transition-all shadow-xl"
                    >
                        <X className="h-6 w-6" />
                    </motion.button>
                </div>

                {/* Content - Spring Physics Transitions */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0, x: 50, filter: "blur(10px)" }}
                        animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                        exit={{ opacity: 0, x: -50, filter: "blur(10px)" }}
                        transition={{
                            type: "spring",
                            stiffness: 150,
                            damping: 20
                        }}
                        className="w-full h-full bg-black flex items-center justify-center"
                    >
                        {currentStory.type === "IMAGE" ? (
                            <img
                                src={currentStory.url}
                                className="w-full h-full object-cover select-none pointer-events-none"
                                draggable={false}
                                alt=""
                            />
                        ) : (
                            <video
                                src={currentStory.url}
                                className="w-full h-full object-cover"
                                autoPlay
                                muted
                                playsInline
                                loop
                            />
                        )}

                        {/* Dramatic Lighting Overlay */}
                        <div className="absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-black/80 to-transparent pointer-events-none" />
                        <div className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/90 to-transparent pointer-events-none" />
                    </motion.div>
                </AnimatePresence>

                {/* Desktop Interactive Areas */}
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-4 z-50 lg:pointer-events-none pointer-events-auto">
                    <div className="w-1/4 h-[400px] pointer-events-auto hidden lg:block" />
                    <div className="w-1/4 h-[400px] pointer-events-auto hidden lg:block" />
                </div>

                {/* RSVP Overlay */}
                {(currentStory.user.role === "MARKETING" || currentStory.user.role === "OWNER") && (
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.3 }}
                        className="absolute bottom-12 left-8 right-8 z-[60]"
                    >
                        <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={(e) => {
                                e.stopPropagation();
                                window.open(`https://wa.me/628123456789?text=Saw the ${currentStory.user.username} story!`, '_blank');
                            }}
                            className="w-full glass-gold-card py-5 px-8 rounded-2xl flex items-center justify-between group overflow-hidden"
                        >
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-metallic-gold/10 rounded-xl text-metallic-gold border border-metallic-gold/20">
                                    <MessageCircle className="h-6 w-6" />
                                </div>
                                <div className="text-left">
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-metallic-gold/60">Operative RSVP</p>
                                    <p className="text-sm font-black text-soft-white uppercase italic">Direct Access</p>
                                </div>
                            </div>
                            <Sparkles className="h-5 w-5 text-metallic-gold animate-pulse" />
                        </motion.button>
                    </motion.div>
                )}

                {/* Desktop Desktop Nav Controls */}
                <div className="hidden lg:block">
                    <motion.button
                        whileHover={{ x: -10, scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => { e.stopPropagation(); handlePrev(); }}
                        disabled={currentIndex === 0}
                        className="absolute -left-32 top-1/2 -translate-y-1/2 p-6 glass-card rounded-full border border-white/10 disabled:opacity-5 transition-all shadow-3xl text-white/40 hover:text-white"
                    >
                        <ChevronLeft className="h-8 w-8" />
                    </motion.button>
                    <motion.button
                        whileHover={{ x: 10, scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => { e.stopPropagation(); handleNext(); }}
                        className="absolute -right-32 top-1/2 -translate-y-1/2 p-6 glass-card rounded-full border border-white/10 transition-all shadow-3xl text-white/40 hover:text-white"
                    >
                        <ChevronRight className="h-8 w-8" />
                    </motion.button>
                </div>
            </motion.div>
        </motion.div>
    );
}
