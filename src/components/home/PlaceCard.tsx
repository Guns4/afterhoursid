import Image from "next/image";
import { CheckCircle, MapPin, Star, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

// Gold-themed fallback image for venues
const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect fill='%23121212' width='400' height='300'/%3E%3Ccircle fill='%23D4AF37' cx='200' cy='130' r='60' opacity='0.15'/%3E%3Ctext fill='%23D4AF37' x='200' y='210' font-family='sans-serif' font-size='16' text-anchor='middle' opacity='0.5'%3EVenue%3C/text%3E%3C/svg%3E";

interface PlaceCardProps {
    place: {
        id: string;
        name: string;
        category: string;
        image: string;
        rating: number;
        reviews: number;
        distance: string;
        isVerified: boolean;
        tier: "free" | "silver" | "gold" | "platinum";
        isLiveNow: boolean;
    };
}

export function PlaceCard({ place }: PlaceCardProps) {
    // Handle missing/404 images with fallback
    const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
        e.currentTarget.src = FALLBACK_IMAGE;
    };

    // Determine badge color based on tier
    const getBadgeColor = () => {
        switch (place.tier) {
            case "platinum":
            case "gold":
                return "text-metallic-gold";
            case "silver":
                return "text-gray-300";
            default:
                return "text-blue-500"; // Standard verified blue
        }
    };

    return (
        <div className="bg-obsidian rounded-2xl overflow-hidden border border-[#222] hover:border-metallic-gold/50 transition-all group shadow-lg">
            {/* Image container */}
            <div className="relative h-64 w-full overflow-hidden">
                <img
                    src={place.image}
                    alt={place.name}
                    onError={handleImageError}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-deep-black via-transparent to-transparent opacity-90" />

                {/* Top Badges */}
                <div className="absolute top-4 left-4 flex gap-2">
                    <div className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-soft-white border border-white/10">
                        {place.category}
                    </div>
                    {place.isLiveNow && (
                        <div className="bg-red-600/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white border border-red-500/50 flex items-center gap-1 animate-pulse">
                            <span className="w-1.5 h-1.5 rounded-full bg-white" /> Live
                        </div>
                    )}
                </div>
            </div>

            {/* Content */}
            <div className="p-5">
                <div className="flex justify-between items-start mb-2">
                    <div>
                        <h3 className="text-xl font-bold text-soft-white flex items-center gap-2">
                            {place.name}
                            {place.isVerified && (
                                <CheckCircle className={cn("h-5 w-5", getBadgeColor())} />
                            )}
                        </h3>
                        <div className="flex items-center text-gray-400 text-sm mt-1">
                            <MapPin className="h-4 w-4 mr-1" />
                            {place.distance}
                        </div>
                    </div>
                    <div className="flex items-center bg-[#1a1a1a] px-2 py-1 rounded-lg border border-[#333]">
                        <Star className="h-4 w-4 text-metallic-gold mr-1 fill-metallic-gold" />
                        <span className="font-bold text-white text-sm">{place.rating}</span>
                        <span className="text-xs text-gray-500 ml-1">({place.reviews})</span>
                    </div>
                </div>

                {/* Action Button */}
                <button className="mt-4 w-full bg-gradient-to-r from-metallic-gold to-yellow-600 hover:from-yellow-500 hover:to-metallic-gold text-deep-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all transform active:scale-[0.98]">
                    <MessageCircle className="h-5 w-5" />
                    Book via WhatsApp
                </button>
            </div>
        </div>
    );
}
