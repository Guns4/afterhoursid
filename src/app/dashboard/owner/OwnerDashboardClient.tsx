"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Store, UserPlus, FileText, Verified, ShieldCheck, Trash2, Settings, PlusCircle, CheckCircle2, LayoutDashboard, Sparkles, ArrowRight } from "lucide-react";
import { useState } from "react";

interface OwnerDashboardClientProps {
    business: {
        name: string;
        category: string;
        isVerified: boolean;
        verificationLevel: "BLUE" | "GOLD";
    },
    staff: any[];
}

const containerVariants = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
            delayChildren: 0.2
        }
    }
};

const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 100 } }
};

export default function OwnerDashboardClient({ business, staff: initialStaff }: OwnerDashboardClientProps) {
    const [staff, setStaff] = useState(initialStaff);
    const [isAddingStaff, setIsAddingStaff] = useState(false);

    return (
        <div className="min-h-screen bg-deep-black text-soft-white p-6 md:p-12 w-full max-w-7xl mx-auto pt-32 pb-24">

            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8"
            >
                <div className="flex items-center gap-6">
                    <motion.div
                        whileHover={{ scale: 1.05, rotate: -5 }}
                        className="p-5 bg-white/[0.03] backdrop-blur-2xl rounded-3xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                    >
                        <Store className="h-10 w-10 text-metallic-gold" />
                    </motion.div>
                    <div>
                        <div className="flex items-center gap-3">
                            <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase italic">{business.name}</h1>
                            {business.isVerified && (
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className={`p-1 px-3 rounded-full text-[10px] font-black uppercase tracking-widest border flex items-center gap-2 ${business.verificationLevel === 'GOLD'
                                            ? 'bg-metallic-gold/10 border-metallic-gold/30 text-metallic-gold'
                                            : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                                        }`}
                                >
                                    <ShieldCheck className="h-3 w-3" /> {business.verificationLevel} Certified
                                </motion.div>
                            )}
                        </div>
                        <p className="text-gray-500 mt-2 font-medium flex items-center gap-2 uppercase tracking-[0.2em] text-xs">
                            <LayoutDashboard className="h-4 w-4 text-metallic-gold/50" /> {business.category} • Corporate HQ
                        </p>
                    </div>
                </div>

                <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all text-gray-400 hover:text-soft-white group"
                >
                    <Settings className="h-6 w-6 group-hover:rotate-90 transition-transform duration-700" />
                </motion.button>
            </motion.div>

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 lg:grid-cols-3 gap-10"
            >
                {/* Left Column: Business Insights */}
                <motion.div variants={itemVariants} className="lg:col-span-1 space-y-8">

                    {/* Verification Status Card */}
                    <div className="glass-card rounded-[2.5rem] p-8 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-metallic-gold/5 rounded-full -mr-16 -mt-16 blur-3xl group-hover:scale-150 transition-transform duration-700"></div>
                        <h3 className="text-xl font-bold mb-8 flex items-center gap-3">
                            <Verified className="h-5 w-5 text-metallic-gold" /> Verification Tier
                        </h3>
                        <div className="p-6 rounded-[2rem] bg-black/40 border border-white/5 mb-8">
                            <div className="flex items-center gap-4">
                                <ShieldCheck className={`h-8 w-8 ${business.verificationLevel === 'GOLD' ? 'text-metallic-gold' : 'text-blue-400'}`} />
                                <div>
                                    <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Active Badge</p>
                                    <h4 className="text-xl font-black">{business.isVerified ? 'Elite Verified' : 'Standard Partner'}</h4>
                                </div>
                            </div>
                        </div>
                        <motion.button
                            whileHover={{ x: 5 }}
                            className="text-xs font-black uppercase tracking-widest text-metallic-gold flex items-center gap-2 hover:underline"
                        >
                            Review Privileges <ArrowRight className="h-4 w-4" />
                        </motion.button>
                    </div>

                    {/* PDF Asset Control */}
                    <div className="glass-gold-card rounded-[2.5rem] p-8 relative overflow-hidden group">
                        <div className="absolute inset-0 bg-gradient-to-br from-metallic-gold/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                        <h3 className="text-xl font-bold mb-6 flex items-center gap-3 relative z-10">
                            <FileText className="h-5 w-5 text-metallic-gold" /> Visual Price Lists
                        </h3>
                        <motion.div
                            whileHover={{ scale: 0.98 }}
                            className="border-2 border-dashed border-metallic-gold/20 bg-black/40 rounded-[2rem] p-10 text-center hover:border-metallic-gold/50 transition-all cursor-pointer relative z-10 group/btn"
                        >
                            <PlusCircle className="h-12 w-12 text-gray-700 mx-auto mb-4 group-hover/btn:text-metallic-gold group-hover/btn:scale-110 transition-all" />
                            <p className="text-sm font-black text-soft-white uppercase tracking-widest">Deploy Menu PDF</p>
                            <p className="text-[10px] text-gray-500 mt-2 uppercase tracking-[0.2em]">Max capacity 10MB</p>
                        </motion.div>
                    </div>
                </motion.div>

                {/* Right Column: Workforce Management */}
                <motion.div variants={itemVariants} className="lg:col-span-2">
                    <div className="glass-card rounded-[3rem] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.8)] border-white/10">
                        <div className="p-10 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
                            <div className="flex items-center gap-6">
                                <div className="p-4 rounded-[1.5rem] bg-white/5 text-gray-400 shadow-inner">
                                    <UserPlus className="h-7 w-7" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-black tracking-tight uppercase italic">Staff Command</h2>
                                    <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Operational Marketing Network</p>
                                </div>
                            </div>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setIsAddingStaff(true)}
                                className="px-8 py-3 bg-metallic-gold text-deep-black font-black uppercase tracking-widest rounded-xl text-xs shadow-xl shadow-metallic-gold/10"
                            >
                                Recruit Staff
                            </motion.button>
                        </div>

                        <div className="p-0 overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-black/40 text-gray-600 uppercase text-[10px] font-black tracking-[0.2em]">
                                    <tr>
                                        <th className="px-10 py-6">Operative Name</th>
                                        <th className="px-10 py-6">Engagement Role</th>
                                        <th className="px-10 py-6">Lead Momentum</th>
                                        <th className="px-10 py-6 text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {staff.map((member, idx) => (
                                        <motion.tr
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: 0.5 + (idx * 0.1) }}
                                            key={idx}
                                            className="group hover:bg-white/[0.02] transition-colors"
                                        >
                                            <td className="px-10 py-8">
                                                <div className="flex items-center gap-4 text-soft-white font-black text-lg tracking-tight group-hover:text-luxury-gradient transition-colors">
                                                    {member.name}
                                                </div>
                                            </td>
                                            <td className="px-10 py-8">
                                                <span className="text-[10px] font-black text-gray-500 border border-white/5 px-4 py-2 rounded-full uppercase tracking-widest bg-white/[0.01]">
                                                    {member.role}
                                                </span>
                                            </td>
                                            <td className="px-10 py-8">
                                                <div className="flex flex-col gap-2">
                                                    <div className="flex justify-between items-center w-48">
                                                        <span className="text-sm text-soft-white/60 font-black">{member.leads} leads</span>
                                                        <span className="text-[10px] text-metallic-gold font-bold">{Math.round((member.leads / 500) * 100)}%</span>
                                                    </div>
                                                    <div className="w-48 h-[3px] bg-white/5 rounded-full overflow-hidden">
                                                        <motion.div
                                                            initial={{ width: 0 }}
                                                            animate={{ width: `${(member.leads / 500) * 100}%` }}
                                                            transition={{ duration: 1.5, ease: "easeOut" }}
                                                            className="h-full bg-gradient-to-r from-metallic-gold to-yellow-500 shadow-[0_0_10px_rgba(212,175,55,0.5)]"
                                                        />
                                                    </div>
                                                </div>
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
                    </div>
                </motion.div>
            </motion.div>

            {/* Premium Staff Recruit Modal */}
            <AnimatePresence>
                {isAddingStaff && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/90 backdrop-blur-2xl"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 30 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 30 }}
                            className="glass-card border-metallic-gold/30 rounded-[3rem] p-12 max-w-xl w-full shadow-[0_0_100px_rgba(212,175,55,0.2)] relative overflow-hidden"
                        >
                            <h3 className="text-3xl font-black mb-8 text-luxury-gradient flex items-center gap-4 italic underline-offset-8 decoration-metallic-gold/30">
                                <Sparkles className="h-8 w-8" /> Recruit Marketing Operative
                            </h3>
                            <div className="space-y-8">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] ml-4">Identity Handle</label>
                                    <input type="text" placeholder="@operative_name" className="w-full bg-white/5 border border-white/10 rounded-[1.5rem] px-8 py-5 text-soft-white focus:outline-none focus:border-metallic-gold transition-all text-xl font-medium" />
                                </div>
                                <div className="p-6 bg-metallic-gold/5 rounded-[1.5rem] border border-metallic-gold/10 text-xs text-gray-400 leading-relaxed font-medium italic">
                                    Note: Recruited accounts will gain secure access to high-conversion metrics and campaign launch capabilities for <span className="text-metallic-gold font-black">{business.name}</span>.
                                </div>
                                <div className="flex gap-6 pt-6">
                                    <button onClick={() => setIsAddingStaff(false)} className="flex-1 py-5 text-gray-600 font-black uppercase tracking-widest hover:text-white transition-colors">Abort</button>
                                    <button className="flex-1 py-5 bg-metallic-gold text-deep-black font-black uppercase tracking-widest rounded-[1.5rem] shadow-[0_20px_40px_rgba(212,175,55,0.3)] hover:scale-105 active:scale-95 transition-all">Authorize Access</button>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
