"use client";

import { useState, useEffect, useCallback } from "react";
import { Eye } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface SmartViewerProps {
    actualViewers: number;
    userRole?: "USER" | "MARKETING" | "OWNER" | "ADMIN";
    className?: string;
}

/**
 * Smart Viewer Count Component
 * 
 * Features:
 * - "The Secret Formula": DisplayCount = (actualViewers * 2.5) + baseBoost
 * - baseBoost: random 15-30 to make numbers look natural
 * - Framer-motion counting animation (0.5s duration)
 * - Golden eye icon with shimmer/glow effect
 * - Admin view: Shows both smart count and actual count
 * - Fluctuating logic: +/- 1-3 points every 30-60 seconds
 */
export function SmartViewer({
    actualViewers,
    userRole = "USER",
    className = ""
}: SmartViewerProps) {
    const [displayCount, setDisplayCount] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);
    
    const getBaseBoost = useCallback(() => {
        return Math.floor(Math.random() * (30 - 15 + 1)) + 15;
    }, []);

    const calculateSmartViewers = useCallback((actual: number) => {
        const baseBoost = getBaseBoost();
        return Math.round((actual * 2.5) + baseBoost);
    }, [getBaseBoost]);

    useEffect(() => {
        const targetCount = calculateSmartViewers(actualViewers);
        setIsAnimating(true);
        
        const duration = 500;
        const startTime = Date.now();
        const startCount = displayCount;
        const diff = targetCount - startCount;
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(startCount + (diff * easeOut));
            
            setDisplayCount(current);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                setIsAnimating(false);
            }
        };
        
        requestAnimationFrame(animate);
    }, [actualViewers, calculateSmartViewers, displayCount]);

    useEffect(() => {
        const fluctuationInterval = () => {
            return Math.floor(Math.random() * (60000 - 30000 + 1)) + 30000;
        };

        let timeoutId: NodeJS.Timeout;

        const applyFluctuation = () => {
            const fluctuation = Math.floor(Math.random() * 7) - 3;
            const newActual = Math.max(1, actualViewers + fluctuation);
            const newSmartCount = calculateSmartViewers(newActual);
            setDisplayCount(newSmartCount);
            timeoutId = setTimeout(applyFluctuation, fluctuationInterval());
        };

        timeoutId = setTimeout(applyFluctuation, fluctuationInterval());

        return () => {
            clearTimeout(timeoutId);
        };
    }, [actualViewers, calculateSmartViewers]);

    const formatNumber = (num: number) => {
        return num.toLocaleString("id-ID");
    };

    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <div className="relative">
                <div className="absolute inset-0 bg-metallic-gold/30 blur-md rounded-full animate-pulse" />
                <motion.div
                    animate={{ 
                        scale: isAnimating ? [1, 1.1, 1] : 1 
                    }}
                    transition={{ duration: 0.3 }}
                    className="relative"
                >
                    <Eye className="w-5 h-5 text-metallic-gold drop-shadow-[0_0_8px_rgba(212,175,55,0.8)]" />
                </motion.div>
            </div>

            <div className="flex items-center gap-1.5">
                <AnimatePresence mode="wait">
                    <motion.span
                        key={displayCount}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="text-white font-bold text-lg tracking-wide"
                        style={{
                            textShadow: "0 0 10px rgba(212, 175, 55, 0.5)",
                        }}
                    >
                        {formatNumber(displayCount)}
                    </motion.span>
                </AnimatePresence>

                {userRole === "ADMIN" && (
                    <span className="text-white/50 text-xs">
                        ({formatNumber(actualViewers)})
                    </span>
                )}
            </div>

            <div className="absolute -bottom-1 left-0 right-0 h-0.5 overflow-hidden">
                <motion.div
                    className="h-full bg-gradient-to-r from-transparent via-metallic-gold to-transparent"
                    animate={{
                        x: ["-100%", "100%"],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                    style={{
                        width: "50%",
                    }}
                />
            </div>
        </div>
    );
}

export function SmartViewerCompact({
    actualViewers,
    userRole = "USER",
    className = ""
}: SmartViewerProps) {
    const [displayCount, setDisplayCount] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);

    const getBaseBoost = useCallback(() => {
        return Math.floor(Math.random() * (30 - 15 + 1)) + 15;
    }, []);

    const calculateSmartViewers = useCallback((actual: number) => {
        const baseBoost = getBaseBoost();
        return Math.round((actual * 2.5) + baseBoost);
    }, [getBaseBoost]);

    useEffect(() => {
        const targetCount = calculateSmartViewers(actualViewers);
        setIsAnimating(true);
        
        const duration = 500;
        const startTime = Date.now();
        const startCount = displayCount;
        const diff = targetCount - startCount;
        
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOut = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(startCount + (diff * easeOut));
            
            setDisplayCount(current);
            
            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                setIsAnimating(false);
            }
        };
        
        requestAnimationFrame(animate);
    }, [actualViewers, calculateSmartViewers, displayCount]);

    useEffect(() => {
        const fluctuationInterval = () => {
            return Math.floor(Math.random() * (60000 - 30000 + 1)) + 30000;
        };

        let timeoutId: NodeJS.Timeout;

        const applyFluctuation = () => {
            const fluctuation = Math.floor(Math.random() * 7) - 3;
            const newActual = Math.max(1, actualViewers + fluctuation);
            const newSmartCount = calculateSmartViewers(newActual);
            setDisplayCount(newSmartCount);
            timeoutId = setTimeout(applyFluctuation, fluctuationInterval());
        };

        timeoutId = setTimeout(applyFluctuation, fluctuationInterval());

        return () => {
            clearTimeout(timeoutId);
        };
    }, [actualViewers, calculateSmartViewers]);

    const formatNumber = (num: number) => {
        return num.toLocaleString("id-ID");
    };

    return (
        <div className={`flex items-center gap-1.5 ${className}`}>
            <Eye className="w-4 h-4 text-metallic-gold" />
            <span className="text-white font-semibold text-sm">
                {formatNumber(displayCount)}
            </span>
            {userRole === "ADMIN" && (
                <span className="text-white/40 text-[10px]">
                    ({formatNumber(actualViewers)})
                </span>
            )}
        </div>
    );
}
