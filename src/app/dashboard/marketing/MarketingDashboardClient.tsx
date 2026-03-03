"use client";

import { motion } from "framer-motion";
import { MessageCircle, Megaphone, BarChart3, Users, Plus, Trash2, Calendar, TrendingUp, ArrowUpRight, Sparkles } from "lucide-react";
import { useState } from "react";

interface MarketingDashboardClientProps {
    stats: {
        waClicks: number;
        profileViews: number;
        activePromos: number;
        conversionRate: string;
    },
    promos: any[];
}

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    show: { opacity: 1, scale: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } }
};

export default function MarketingDashboardClient({ stats, promos: initialPromos }: MarketingDashboardClientProps) {
    const [promos, setPromos] = useState(initialPromos);
    const [isAddingPromo, setIsAddingPromo] = useState(false);

    return (
        <div className="min-h-screen bg-deep-black text-soft-white p-6 md:p-12 w-full max-w-7xl mx-auto pt-32 pb-24">

            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8"
            >
                <div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-soft-white uppercase italic">
                        Marketing <span className="text-luxury-gradient">Force</span>
                    </h1>
                    <p className="text-gray-500 mt-2 font-medium flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-metallic-gold" /> Performance analytics and campaign orchestration.
                    </p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsAddingPromo(true)}
                    className="bg-metallic-gold text-deep-black font-black px-10 py-5 rounded-2xl transition-all flex items-center gap-3 shadow-[0_20px_40px_rgba(212,175,55,0.2)] hover:shadow-[0_25px_50px_rgba(212,175,55,0.4)]"
                >
                    <Plus className="h-6 w-6" /> Launch Campaign
                </motion.button>
            </motion.div>

            {/* Analytics Grid - Staggered */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16"
            >
                {[
                    { label: "WhatsApp Leads", value: stats.waClicks, icon: MessageCircle, color: "text-green-500", trend: "+12%" },
                    { label: "Profile Views", value: stats.profileViews, icon: Users, color: "text-blue-500", trend: "+5%" },
                    { label: "Active Promos", value: stats.activePromos, icon: Megaphone, color: "text-purple-500", trend: "Stable" },
                    { label: "Conversion", value: stats.conversionRate, icon: BarChart3, color: "text-metallic-gold", trend: "+2%" }
                ].map((metric, idx) => (
                    <motion.div
                        key={idx}
                        variants={itemVariants}
                        className="glass-card rounded-[2.5rem] p-8 group hover:border-metallic-gold/30 transition-all duration-500"
                    >
                        <div className="flex justify-between items-start mb-6">
                            <div className={`p-4 rounded-2xl bg-white/5 ${metric.color} group-hover:scale-110 transition-transform duration-500`}>
                                <metric.icon className="h-6 w-6" />
                            </div>
                            <span className={`text-[10px] font-black px-3 py-1.5 rounded-full bg-white/5 ${metric.trend.includes('+') ? 'text-green-500' : 'text-gray-400'}`}>
                                {metric.trend}
                            </span>
                        </div>
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">{metric.label}</p>
                        <h2 className={`text-4xl font-black mt-2 ${metric.color === 'text-metallic-gold' ? 'text-luxury-gradient' : ''}`}>
                            {metric.value}
                        </h2>
                    </motion.div>
                ))}
            </motion.div>

            {/* Campaign Manager with Framer Motion Layout */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="glass-card rounded-[3rem] overflow-hidden shadow-2xl border-white/10"
            >
                <div className="p-10 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
                    <div className="flex items-center gap-5">
                        <div className="p-4 rounded-[1.5rem] bg-metallic-gold/10 text-metallic-gold shadow-inner">
                            <Calendar className="h-7 w-7" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black tracking-tight">Campaign Orchestrator</h2>
                            <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Real-time engagement monitoring</p>
                        </div>
                    </div>
                </div>

                <div className="p-0 overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-black/40 text-gray-500 uppercase text-[10px] font-black tracking-[0.2em]">
                            <tr>
                                <th className="px-10 py-6">Promotion Asset</th>
                                <th className="px-10 py-6">Interaction Impact</th>
                                <th className="px-10 py-6">Status</th>
                                <th className="px-10 py-6 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {promos.map((promo, idx) => (
                                <motion.tr
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.8 + (idx * 0.1) }}
                                    key={idx}
                                    className="group hover:bg-white/[0.02] transition-colors"
                                >
                                    <td className="px-10 py-8">
                                        <div className="flex flex-col">
                                            <span className="text-soft-white font-black text-xl tracking-tight group-hover:text-luxury-gradient transition-colors">{promo.title}</span>
                                            <span className="text-xs text-gray-500 font-medium mt-1">{promo.description}</span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <div className="flex items-center gap-3">
                                            <div className="flex flex-col">
                                                <span className="text-green-500 font-black text-lg flex items-center gap-1">
                                                    {promo.clicks} <ArrowUpRight className="h-4 w-4" />
                                                </span>
                                                <span className="text-[10px] text-gray-600 font-bold uppercase tracking-wider">{promo.lift}% engagement lift</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <span className={`px-4 py-2 rounded-xl text-[10px] font-black tracking-[0.1em] uppercase border ${promo.status === 'ACTIVE'
                                            ? 'bg-green-500/10 text-green-500 border-green-500/20 shadow-[0_0_20px_rgba(34,197,94,0.1)]'
                                            : 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20'
                                            }`}>
                                            {promo.status}
                                        </span>
                                    </td>
                                    <td className="px-10 py-8 text-right">
                                        <motion.button
                                            whileHover={{ scale: 1.2, color: "#ef4444" }}
                                            className="p-3 text-gray-700 transition-colors"
                                        >
                                            <Trash2 className="h-6 w-6" />
                                        </motion.button>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>

            {/* Enhanced Create Promo Modal Overlay */}
            {isAddingPromo && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/90 backdrop-blur-2xl"
                >
                    <motion.div
                        initial={{ scale: 0.9, y: 30 }}
                        animate={{ scale: 1, y: 0 }}
                        className="glass-card border-metallic-gold/30 rounded-[3rem] p-12 max-w-xl w-full shadow-[0_0_100px_rgba(212,175,55,0.1)] relative overflow-hidden"
                    >
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-metallic-gold/50 to-transparent"></div>
                        <h3 className="text-3xl font-black mb-8 text-luxury-gradient italic flex items-center gap-3">
                            <Sparkles className="h-7 w-7" /> Launch New Protocol
                        </h3>
                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-4">Campaign Name</label>
                                <input type="text" placeholder="e.g. Midnight VIP Sessions" className="w-full bg-white/5 border border-white/10 rounded-[1.5rem] px-6 py-5 text-soft-white focus:outline-none focus:border-metallic-gold transition-all" />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-4">Objective Details</label>
                                <textarea placeholder="Describe the luxury experience..." className="w-full bg-white/5 border border-white/10 rounded-[1.5rem] px-6 py-5 text-soft-white focus:outline-none focus:border-metallic-gold h-32 resize-none transition-all" />
                            </div>
                            <div className="flex gap-6 pt-6">
                                <button onClick={() => setIsAddingPromo(false)} className="flex-1 py-5 text-gray-500 font-black uppercase tracking-widest hover:text-white transition-colors">Abort</button>
                                <button className="flex-1 py-5 bg-metallic-gold text-deep-black font-black uppercase tracking-widest rounded-[1.5rem] shadow-2xl hover:scale-105 active:scale-95 transition-all">Execute Promo</button>
                            </div>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </div>
    );
}
