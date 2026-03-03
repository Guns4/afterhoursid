"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { MapPin, ChevronDown } from "lucide-react";

const CATEGORIES = ["All", "Nightclub", "Live Music", "Lounge", "Beach Club", "Executive Spa"];
const CITIES = ["Jakarta", "Bali", "Surabaya", "Bandung"];

export function FilterTabs() {
    const [activeCategory, setActiveCategory] = useState("All");
    const [activeCity, setActiveCity] = useState("Jakarta");

    return (
        <div className="sticky top-16 z-40 bg-deep-black/95 backdrop-blur-md border-b border-obsidian pt-4 shadow-xl">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Location Dropdown Header */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2 cursor-pointer group">
                        <div className="p-2 bg-obsidian rounded-full group-hover:bg-gray-800 transition-colors">
                            <MapPin className="h-5 w-5 text-metallic-gold" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-xs text-gray-400 uppercase tracking-wider font-semibold">Location</span>
                            <div className="flex items-center text-soft-white font-bold text-lg">
                                {activeCity} <ChevronDown className="h-4 w-4 ml-1 text-gray-500" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Categories Tab Bar */}
                <div className="flex space-x-2 overflow-x-auto no-scrollbar pb-3">
                    {CATEGORIES.map((category) => (
                        <button
                            key={category}
                            onClick={() => setActiveCategory(category)}
                            className={cn(
                                "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all",
                                activeCategory === category
                                    ? "bg-metallic-gold text-deep-black"
                                    : "bg-obsidian text-gray-300 hover:bg-gray-800"
                            )}
                        >
                            {category}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
