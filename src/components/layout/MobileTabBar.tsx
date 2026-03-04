"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, PlusSquare, Heart, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export function MobileTabBar() {
    const pathname = usePathname();

    const tabs = [
        { name: "Home", href: "/", icon: Home },
        { name: "Explore", href: "/explore", icon: Compass },
        { name: "Post", href: "/create", icon: PlusSquare },
        { name: "Activity", href: "/activity", icon: Heart },
        { name: "Profile", href: "/profile", icon: User },
    ];

    return (
        <motion.nav 
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 100, damping: 20 }}
            className="md:hidden fixed bottom-0 w-full z-50"
        >
            {/* Glassmorphism floating bar */}
            <div 
                className="mx-4 mb-4 rounded-2xl"
                style={{
                    background: 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.02) 100%)',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    border: '1px solid rgba(212, 175, 55, 0.2)',
                    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), 0 0 15px rgba(212, 175, 55, 0.1)',
                }}
            >
                <div className="flex justify-around items-center h-16 px-2">
                    {tabs.map((tab) => {
                        const isActive = pathname === tab.href;
                        return (
                            <Link
                                key={tab.name}
                                href={tab.href}
                                className={cn(
                                    "flex flex-col items-center justify-center w-full h-full relative rounded-xl transition-all duration-300",
                                    isActive 
                                        ? "text-gold-neon" 
                                        : "text-gray-500 hover:text-gray-300"
                                )}
                            >
                                {/* Active indicator glow */}
                                {isActive && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute inset-0 bg-gold-neon/10 rounded-xl"
                                        initial={false}
                                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                    />
                                )}
                                <tab.icon 
                                    className={cn(
                                        "h-6 w-6 mb-0.5 relative z-10", 
                                        isActive ? "stroke-[2.5px]" : "stroke-2"
                                    )} 
                                />
                                {/* Active dot */}
                                {isActive && (
                                    <motion.div 
                                        layoutId="activeDot"
                                        className="w-1 h-1 rounded-full bg-gold-neon absolute bottom-2"
                                        initial={false}
                                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                                    />
                                )}
                            </Link>
                        );
                    })}
                </div>
            </div>
        </motion.nav>
    );
}
