"use client";

import { Check, Sparkles, Crown, Zap, Shield, TrendingUp } from "lucide-react";

export default function PricingPage() {
    const plans = [
        {
            name: "SILVER",
            subtitle: "The Starter Entry",
            target: "Bar kecil atau Marketing perorangan",
            price: "99",
            originalPrice: "149",
            duration: "per bulan",
            adsCredit: "10rb",
            features: [
                { text: "Profile Listing Dasar", icon: Check },
                { text: "Upload 5 Foto Galeri", icon: Check },
                { text: "1 Story per 24 jam", icon: Check },
                { text: "Basic Place Discovery", icon: Check },
                { text: "Silver Verification Badge", icon: Shield },
            ],
            cta: "Mulai Eksis Sekarang",
            fomo: "Jangan biarkan kompetitor mengambil tamu Anda hanya karena mereka lebih mudah ditemukan.",
            color: "border-gray-400/30",
            bgGradient: "from-gray-600/20 to-gray-800/20",
            buttonColor: "bg-gradient-to-r from-gray-300 to-gray-400 text-deep-black hover:from-white hover:to-gray-200",
            glowColor: "none",
            badge: null,
            scale: "scale-100",
        },
        {
            name: "GOLD",
            subtitle: "The Professional Choice",
            target: "Club menengah, Executive Karaoke, atau PR Senior",
            price: "249",
            originalPrice: "349",
            duration: "per bulan",
            adsCredit: "50rb",
            features: [
                { text: "Centang Biru Verified", icon: Shield },
                { text: "Unlimited Foto Galeri", icon: Check },
                { text: "Unlimited Stories", icon: Check },
                { text: "Prioritas di Search Results", icon: TrendingUp },
                { text: "Direct WA Booking Config", icon: Zap },
                { text: "Akses Owner Dashboard", icon: Check },
            ],
            cta: "Dominasi Kota Anda",
            fomo: "Tanpa Centang Biru dan Prioritas Search, profil Anda hanya akan menjadi penonton saat venue lain panen reservasi setiap malam.",
            color: "border-metallic-gold/50",
            bgGradient: "from-metallic-gold/20 to-yellow-900/20",
            buttonColor: "bg-gradient-to-r from-metallic-gold to-yellow-600 text-deep-black hover:opacity-90",
            glowColor: "shadow-[0_0_40px_rgba(212,175,55,0.15)]",
            badge: null,
            scale: "scale-100",
        },
        {
            name: "PLATINUM",
            subtitle: "The Elite Ownership",
            target: "Top-tier Nightclub, Beach Club, & Luxury Lounge",
            price: "499",
            originalPrice: "699",
            duration: "per bulan",
            adsCredit: "100rb",
            features: [
                { text: "Platinum Elite Badge", icon: Crown },
                { text: "Semua Fitur GOLD", icon: Check },
                { text: "Featured di Hero Story Bar", icon: Sparkles },
                { text: "Top 1% Priority Placement", icon: TrendingUp },
                { text: "Dedicated VIP Support 24/7", icon: Shield },
                { text: "Advanced Analytics Dashboard", icon: Zap },
                { text: "Priority Ads Campaign Management", icon: Check },
            ],
            cta: "Ambil Tahta Tertinggi",
            fomo: "Hanya tersedia untuk venue yang siap menjadi nomor 1. Melewatkan paket ini berarti memberikan panggung utama AfterNightID —termasuk saldo iklan dan prioritas teratas— kepada kompetitor terdekat Anda. Jangan menyesal saat tamu setia Anda mulai berpindah tempat.",
            color: "border-blue-400/60",
            bgGradient: "from-blue-500/20 via-indigo-600/20 to-purple-700/20",
            buttonColor: "bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 text-white hover:opacity-90",
            glowColor: "shadow-[0_0_60px_rgba(212,175,55,0.25)] animate-pulse",
            badge: "Best ROI for Clubs",
            scale: "scale-110 z-10",
        },
    ];

    return (
        <div className="min-h-screen bg-deep-black text-soft-white pt-24 pb-20 w-full px-4 sm:px-6 lg:px-8 overflow-hidden">
            {/* Background Effects */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-metallic-gold/5 rounded-full blur-[100px]" />
                <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-[100px]" />
            </div>

            <div className="max-w-7xl mx-auto text-center relative z-10">
                {/* Header */}
                <div className="mb-16">
                    <span className="inline-block px-4 py-1.5 bg-metallic-gold/10 border border-metallic-gold/30 rounded-full text-metallic-gold text-sm font-semibold tracking-wider mb-6">
                        MIDNIGHT GOLD EDITION
                    </span>
                    <h1 className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight">
                        Pilih <span className="text-metallic-gold">Dominasi</span> Anda
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        Tiga paket. Satu tujuan: membuat venue Anda tidak bisa diabaikan.
                    </p>
                </div>

                {/* Pricing Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-6 items-start justify-center">
                    {plans.map((plan, index) => (
                        <div
                            key={index}
                            className={`relative ${plan.scale} transition-all duration-500`}
                        >
                            {/* Gold Glow Animation for Platinum */}
                            {plan.name === "PLATINUM" && (
                                <div className="absolute -inset-2 bg-gradient-to-r from-metallic-gold via-yellow-400 to-metallic-gold rounded-[28px] opacity-30 blur-xl animate-pulse" style={{ animationDuration: '3s' }} />
                            )}

                            {/* Best ROI Badge */}
                            {plan.badge && (
                                <div className="absolute -top-5 left-1/2 -translate-x-1/2 z-20">
                                    <div className="bg-gradient-to-r from-metallic-gold to-yellow-500 text-deep-black text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider shadow-lg flex items-center gap-1.5">
                                        <Crown className="h-3 w-3" />
                                        {plan.badge}
                                    </div>
                                </div>
                            )}

                            {/* Card */}
                            <div className={`relative h-full bg-gradient-to-br ${plan.bgGradient} rounded-3xl p-8 border ${plan.color} ${plan.glowColor} flex flex-col backdrop-blur-sm`}>
                                {/* Header */}
                                <div className="mb-6 border-b border-white/10 pb-6">
                                    <h3 className="text-2xl font-bold mb-1">{plan.name}</h3>
                                    <p className="text-metallic-gold text-sm font-medium mb-3">{plan.subtitle}</p>
                                    <p className="text-gray-400 text-xs">{plan.target}</p>
                                </div>

                                {/* Price */}
                                <div className="mb-6">
                                    <div className="flex items-baseline justify-center gap-2">
                                        <span className="text-sm text-gray-500 line-through">{plan.originalPrice}rb</span>
                                        <span className="text-5xl font-extrabold text-soft-white">Rp{plan.price}</span>
                                        <span className="text-sm text-gray-400">rb</span>
                                    </div>
                                    <div className="mt-2 inline-flex items-center gap-1.5 bg-metallic-gold/10 px-3 py-1 rounded-full">
                                        <Zap className="h-3.5 w-3.5 text-metallic-gold" />
                                        <span className="text-metallic-gold text-xs font-semibold">Bonus Ads Credit Rp{plan.adsCredit}</span>
                                    </div>
                                    <p className="text-gray-500 text-xs mt-1">Investasi bersih hanya ~{parseInt(plan.price) - parseInt(plan.adsCredit)}rban/bulan</p>
                                </div>

                                {/* Features */}
                                <ul className="flex-1 space-y-3 mb-6 text-left">
                                    {plan.features.map((feature, fIndex) => (
                                        <li key={fIndex} className="flex items-start gap-3">
                                            <feature.icon className="h-5 w-5 text-metallic-gold shrink-0 mt-0.5" />
                                            <span className="text-gray-300 text-sm leading-relaxed">{feature.text}</span>
                                        </li>
                                    ))}
                                </ul>

                                {/* FOMO Text */}
                                <div className="mb-6 p-4 bg-red-500/5 border border-red-500/10 rounded-xl">
                                    <p className="text-gray-400 text-xs italic leading-relaxed">
                                        ⚠️ {plan.fomo}
                                    </p>
                                </div>

                                {/* CTA Button */}
                                <button className={`w-full py-4 px-6 rounded-xl font-bold transition-all ${plan.buttonColor} transform hover:scale-[1.02] active:scale-[0.98]`}>
                                    {plan.cta}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Trust Badges */}
                <div className="mt-20 flex flex-wrap justify-center gap-8 text-gray-500">
                    <div className="flex items-center gap-2">
                        <Shield className="h-5 w-5 text-metallic-gold" />
                        <span className="text-sm">Verified & Secure</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <Zap className="h-5 w-5 text-metallic-gold" />
                        <span className="text-sm">Instant Activation</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-metallic-gold" />
                        <span className="text-sm">30-Day Money Back</span>
                    </div>
                </div>

                {/* FAQ Teaser */}
                <div className="mt-16 p-8 bg-obsidian/50 border border-white/5 rounded-3xl max-w-3xl mx-auto">
                    <h3 className="text-xl font-bold mb-4">Ada pertanyaan?</h3>
                    <p className="text-gray-400 mb-6">
                        Tim AfterNightID siap membantu Anda memilih paket yang tepat untuk venue Anda.
                    </p>
                    <a 
                        href="mailto:hello@afternightid.com" 
                        className="inline-flex items-center gap-2 text-metallic-gold font-semibold hover:underline"
                    >
                        Hubungi kami →
                    </a>
                </div>
            </div>
        </div>
    );
}
