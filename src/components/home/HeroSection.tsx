import { cn } from "@/lib/utils";
import { Search, MapPin, Mic2, Music, Sparkles, MonitorPlay, MoreHorizontal } from "lucide-react";
import Image from "next/image";

const CATEGORIES = [
    { name: "Karaoke", icon: Mic2 },
    { name: "Club", icon: Music },
    { name: "Spa", icon: Sparkles },
    { name: "KTV", icon: MonitorPlay },
    { name: "Others", icon: MoreHorizontal },
];

export function HeroSection() {
    return (
        <section className="w-full pt-32 pb-16 px-4 flex flex-col items-center justify-center text-center bg-deep-black relative overflow-hidden">
            {/* Background Glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-metallic-gold/5 blur-[120px] rounded-full pointer-events-none" />

            {/* Main Title */}
            <h1 className="text-4xl md:text-6xl font-extrabold text-soft-white mb-6 tracking-tight max-w-4xl relative z-10">
                Temukan Hiburan Malam <span className="text-transparent bg-clip-text bg-gradient-to-r from-metallic-gold to-yellow-400">Terbaik</span> Anda
            </h1>

            {/* Sub-title */}
            <p className="text-gray-400 text-sm md:text-base max-w-2xl mb-12 relative z-10">
                Temukan venue hiburan malam terbaik di kota Anda. Dari club eksklusif hingga spa tersembunyi, kami hadirkan pengalaman tak terlupakan.
            </p>

            {/* Search Bar Container */}
            <div className="w-full max-w-3xl relative z-10 mb-12 group">
                <div className="absolute -inset-1 bg-gradient-to-r from-metallic-gold/0 via-metallic-gold/20 to-metallic-gold/0 rounded-[32px] blur opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                <div className="relative flex items-center bg-obsidian border border-gray-800 rounded-full p-2 shadow-2xl">
                    <div className="pl-4 pr-2 text-gray-400">
                        <MapPin className="h-5 w-5" />
                    </div>
                    <input
                        type="text"
                        placeholder="Cari lokasi, venue, atau kategori..."
                        className="flex-1 bg-transparent border-none text-soft-white placeholder-gray-500 focus:outline-none text-base md:text-lg"
                    />
                    <button className="bg-gradient-to-r from-metallic-gold to-yellow-600 text-deep-black font-bold px-6 md:px-8 py-3 rounded-full flex items-center gap-2 hover:scale-105 transition-transform">
                        <Search className="h-5 w-5" />
                        <span className="hidden md:inline">Cari</span>
                    </button>
                </div>
            </div>

            {/* Category Buttons */}
            <div className="flex flex-wrap justify-center gap-4 relative z-10">
                {CATEGORIES.map((category) => (
                    <button
                        key={category.name}
                        className="flex flex-col items-center justify-center gap-2 w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-obsidian border border-gray-800 hover:border-metallic-gold/50 hover:bg-gray-900 transition-all group hover:-translate-y-1 hover:shadow-[0_0_20px_rgba(212,175,55,0.15)]"
                    >
                        <div className="p-3 rounded-full bg-deep-black group-hover:bg-metallic-gold/10 transition-colors">
                            <category.icon className="h-6 w-6 text-metallic-gold" />
                        </div>
                        <span className="text-sm font-medium text-gray-300 group-hover:text-metallic-gold transition-colors">{category.name}</span>
                    </button>
                ))}
            </div>
        </section>
    );
}
