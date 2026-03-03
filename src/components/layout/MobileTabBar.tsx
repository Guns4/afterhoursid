"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, PlusSquare, Heart, User } from "lucide-react";
import { cn } from "@/lib/utils";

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
        <nav className="md:hidden fixed bottom-0 w-full z-50 bg-deep-black/90 backdrop-blur-xl border-t border-obsidian pb-safe">
            <div className="flex justify-around items-center h-16">
                {tabs.map((tab) => {
                    const isActive = pathname === tab.href;
                    return (
                        <Link
                            key={tab.name}
                            href={tab.href}
                            className={cn(
                                "flex flex-col items-center justify-center w-full h-full",
                                isActive ? "text-metallic-gold" : "text-gray-500 hover:text-gray-300 transition-colors"
                            )}
                        >
                            <tab.icon className={cn("h-6 w-6 mb-1", isActive ? "stroke-[2.5px]" : "stroke-2")} />
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}
