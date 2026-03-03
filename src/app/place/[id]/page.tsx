import { CheckCircle, MapPin, Globe, Phone, Star, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

// Mock data fetcher
function getPlaceDetails(id: string) {
    return {
        id,
        name: "Sky Garden Club",
        category: "Nightclub",
        tier: "platinum" as "free" | "silver" | "gold" | "platinum",
        isVerified: true,
        isLiveNow: true,
        coverImage: "https://images.unsplash.com/photo-1566737236500-c8ac43014a67?w=1600&q=80",
        avatar: "https://ui-avatars.com/api/?name=SG&background=D4AF37&color=050505",
        description: "The most exclusive multi-level entertainment complex in the heart of the city. Experience world-class DJs, VIP bottle service, and an unforgettable vibe.",
        address: "SCBD Lot 14, Jakarta Selatan",
        mapLink: "https://maps.google.com",
        website: "https://skygarden.id",
        phone: "+6281234567890",
        gallery: [
            "https://images.unsplash.com/photo-1545128485-c400e7702796?w=600&q=80",
            "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=600&q=80",
            "https://images.unsplash.com/photo-1572116469696-31de0f17cc34?w=600&q=80",
            "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=600&q=80",
        ]
    };
}

export default function PlaceProfilePage({ params }: { params: { id: string } }) {
    const place = getPlaceDetails(params.id);

    const getBadgeColor = () => {
        if (place.tier === "platinum" || place.tier === "gold") return "text-metallic-gold";
        if (place.tier === "silver") return "text-gray-300";
        return "text-blue-500";
    };

    return (
        <div className="w-full bg-deep-black min-h-screen pb-24">
            {/* 1. Header Cover & Avatar */}
            <div className="relative h-64 md:h-80 w-full bg-obsidian">
                <img
                    src={place.coverImage}
                    alt="Cover"
                    className="w-full h-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-deep-black to-transparent" />

                {/* Avatar */}
                <div className="absolute -bottom-12 left-4 md:left-8">
                    <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-full p-1 bg-gradient-to-tr from-metallic-gold to-yellow-600 shadow-xl">
                        <img
                            src={place.avatar}
                            alt="Avatar"
                            className="w-full h-full rounded-full border-4 border-deep-black object-cover"
                        />
                    </div>
                </div>

                {/* Live Tag */}
                {place.isLiveNow && (
                    <div className="absolute top-4 right-4 bg-red-600/90 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white border border-red-500/50 flex items-center gap-1 animate-pulse">
                        <span className="w-1.5 h-1.5 rounded-full bg-white" /> Live Now
                    </div>
                )}
            </div>

            {/* 2. Identity & Actions */}
            <div className="max-w-7xl mx-auto px-4 md:px-8 mt-14">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-extrabold text-soft-white flex items-center gap-2">
                            {place.name}
                            {place.isVerified && <CheckCircle className={cn("h-6 w-6 mt-1", getBadgeColor())} />}
                        </h1>
                        <p className="text-metallic-gold font-medium mt-1 uppercase tracking-widest text-sm">
                            {place.category}
                        </p>
                    </div>

                    <div className="flex flex-row gap-2">
                        <button className="flex-1 md:flex-none bg-obsidian hover:bg-gray-800 text-soft-white border border-gray-700 px-6 py-2 rounded-xl font-semibold transition-colors flex justify-center items-center gap-2">
                            <Share2 className="h-4 w-4" /> Share
                        </button>
                        <button className="flex-[2] md:flex-none bg-metallic-gold hover:bg-yellow-500 text-deep-black px-8 py-2 rounded-xl font-bold transition-colors">
                            Book via WA
                        </button>
                    </div>
                </div>

                {/* 3. Bio & Info Links */}
                <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="md:col-span-2 space-y-6">
                        <div>
                            <h3 className="text-lg font-bold text-soft-white mb-2">About</h3>
                            <p className="text-gray-400 leading-relaxed">
                                {place.description}
                            </p>
                        </div>

                        <div className="space-y-3">
                            <a href={place.mapLink} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-gray-300 hover:text-metallic-gold transition-colors">
                                <div className="p-2 bg-obsidian rounded-lg"><MapPin className="h-5 w-5" /></div>
                                <span className="font-medium text-sm">{place.address}</span>
                            </a>
                            <a href={place.website} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-gray-300 hover:text-metallic-gold transition-colors">
                                <div className="p-2 bg-obsidian rounded-lg"><Globe className="h-5 w-5" /></div>
                                <span className="font-medium text-sm">{place.website.replace('https://', '')}</span>
                            </a>
                            <a href={`https://wa.me/${place.phone}`} target="_blank" rel="noreferrer" className="flex items-center gap-3 text-gray-300 hover:text-metallic-gold transition-colors">
                                <div className="p-2 bg-obsidian rounded-lg"><Phone className="h-5 w-5" /></div>
                                <span className="font-medium text-sm">{place.phone}</span>
                            </a>
                        </div>
                    </div>

                    {/* 4. Gallery Grid */}
                    <div className="md:col-span-1">
                        <h3 className="text-lg font-bold text-soft-white mb-4">Gallery</h3>
                        <div className="grid grid-cols-2 gap-2">
                            {place.gallery.map((img, idx) => (
                                <div key={idx} className="aspect-square bg-obsidian rounded-xl overflow-hidden group">
                                    <img
                                        src={img}
                                        alt={`Gallery ${idx}`}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                </div>
                            ))}
                        </div>
                        {place.tier === "free" && (
                            <p className="text-xs text-center text-gray-500 mt-4 italic">
                                Free accounts are limited to 3 photos.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
