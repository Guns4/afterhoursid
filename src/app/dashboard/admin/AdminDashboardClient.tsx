"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Search, Trash2, Ban, CheckCircle2, User, Filter, Activity, DollarSign, Clock, Users, Sparkles, MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { moderateUser, toggleVerification } from "@/lib/actions/user-actions";

interface AdminDashboardClientProps {
    users: any[];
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

export default function AdminDashboardClient({ users: initialUsers }: AdminDashboardClientProps) {
    const [users, setUsers] = useState(initialUsers);
    const [searchTerm, setSearchTerm] = useState("");

    const handleToggleVerification = async (userId: string, isVerified: boolean) => {
        const result = await toggleVerification(userId, !isVerified);
        if (result.success) {
            setUsers(users.map(u => u.id === userId ? { ...u, isVerified: !isVerified, subscriptionStatus: !isVerified ? "PLATINUM" : "FREE" } : u));
        } else {
            alert(result.error);
        }
    };

    const handleModeration = async (userId: string, action: "DELETE" | "BAN") => {
        if (!confirm(`Confirm escalation: ${action.toLowerCase()} user ${userId}?`)) return;

        const result = await moderateUser(userId, action);
        if (result.success) {
            if (action === "DELETE") {
                setUsers(users.filter(u => u.id !== userId));
            } else {
                alert("Protocol executed: User restricted.");
            }
        } else {
            alert(result.error);
        }
    };

    const filteredUsers = users.filter(u =>
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-deep-black text-soft-white p-6 md:p-12 w-full max-w-7xl mx-auto pt-32 pb-24">

            <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex flex-col md:flex-row justify-between items-start md:items-end mb-16 gap-8"
            >
                <div>
                    <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase italic">
                        Control <span className="text-luxury-gradient">Central</span>
                    </h1>
                    <p className="text-gray-500 mt-2 font-medium flex items-center gap-2 uppercase tracking-[0.2em] text-xs">
                        <Activity className="h-4 w-4 text-metallic-gold" /> System-wide operative oversight
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
                    <div className="relative w-full sm:w-96 group">
                        <input
                            type="text"
                            placeholder="Filter operatives..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-2xl pl-14 pr-6 py-5 text-sm focus:outline-none focus:border-metallic-gold transition-all shadow-[0_10px_30px_rgba(0,0,0,0.3)] group-hover:bg-white/[0.05]"
                        />
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-600 group-focus-within:text-metallic-gold transition-colors" />
                    </div>
                </div>
            </motion.div>

            {/* Premium Stats Grid */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-16"
            >
                {[
                    { label: "Network Size", value: "12.4k", icon: Users, color: "text-blue-500" },
                    { label: "Global Revenue", value: "$45.2k", icon: DollarSign, color: "text-green-500" },
                    { label: "Verif Backlog", value: "14", icon: Clock, color: "text-yellow-500" },
                    { label: "Premium Yield", value: "8%", icon: Sparkles, color: "text-metallic-gold" }
                ].map((stat, idx) => (
                    <motion.div
                        key={idx}
                        variants={itemVariants}
                        className="glass-card rounded-[2.5rem] p-8 group hover:border-metallic-gold/30 transition-all"
                    >
                        <div className={`p-4 rounded-2xl bg-white/5 ${stat.color} mb-6 w-fit group-hover:scale-110 transition-transform`}>
                            <stat.icon className="h-6 w-6" />
                        </div>
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">{stat.label}</p>
                        <h2 className="text-4xl font-black mt-1 tracking-tight">{stat.value}</h2>
                    </motion.div>
                ))}
            </motion.div>

            {/* Management Matrix */}
            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="glass-card rounded-[3rem] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.8)] border-white/10"
            >
                <div className="p-10 border-b border-white/5 flex items-center justify-between bg-white/[0.01]">
                    <div className="flex items-center gap-6">
                        <div className="p-4 rounded-[1.5rem] bg-metallic-gold/10 text-metallic-gold shadow-inner border border-metallic-gold/20">
                            <ShieldCheck className="h-7 w-7" />
                        </div>
                        <div>
                            <h2 className="text-2xl font-black tracking-tight uppercase italic">Operative Directory</h2>
                            <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">High-level access management</p>
                        </div>
                    </div>
                    <button className="p-4 rounded-xl bg-white/5 hover:bg-white/10 text-gray-500 transition-all border border-white/5">
                        <Filter className="h-5 w-5" />
                    </button>
                </div>

                <div className="p-0 overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-black/40 text-gray-600 uppercase text-[10px] font-black tracking-[0.2em]">
                            <tr>
                                <th className="px-10 py-6">Identity</th>
                                <th className="px-10 py-6">Classification / Access</th>
                                <th className="px-10 py-6 text-center">Protocol Badge</th>
                                <th className="px-10 py-6 text-right">Escalation</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {filteredUsers.map((u, idx) => (
                                <motion.tr
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.8 + (idx * 0.05) }}
                                    key={u.id}
                                    className="group hover:bg-white/[0.02] transition-colors"
                                >
                                    <td className="px-10 py-8">
                                        <div className="flex items-center gap-5">
                                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-gray-800 to-black border border-white/10 flex items-center justify-center text-xl font-black text-metallic-gold/50 group-hover:text-metallic-gold transition-colors">
                                                {u.name[0]}
                                            </div>
                                            <div className="flex flex-col">
                                                <span className="text-soft-white font-black text-lg tracking-tight group-hover:text-luxury-gradient transition-colors">{u.name}</span>
                                                <span className="text-xs text-gray-600 font-medium">{u.email}</span>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <div className="flex flex-col gap-1.5">
                                            <span className="text-[10px] font-black tracking-widest text-gray-500 uppercase flex items-center gap-2">
                                                <User className="h-3 w-3" /> {u.role}
                                            </span>
                                            <span className={`text-[10px] font-black uppercase tracking-widest rounded-full w-fit px-3 py-1 border ${u.subscriptionStatus !== 'FREE'
                                                    ? 'bg-metallic-gold/10 text-metallic-gold border-metallic-gold/20'
                                                    : 'bg-white/5 text-gray-600 border-white/5'
                                                }`}>
                                                {u.subscriptionStatus} TIER
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8 text-center">
                                        <motion.button
                                            whileHover={{ scale: 1.1 }}
                                            whileTap={{ scale: 0.9 }}
                                            onClick={() => handleToggleVerification(u.id, u.isVerified)}
                                            className={`p-4 rounded-2xl border transition-all ${u.isVerified
                                                ? 'bg-metallic-gold border-metallic-gold text-deep-black shadow-[0_0_20px_rgba(212,175,55,0.4)]'
                                                : 'bg-white/5 border-white/10 text-gray-700 hover:border-metallic-gold/30 hover:text-metallic-gold'
                                                }`}
                                            title={u.isVerified ? "Revoke Protocol Badge" : "Grant Gold Tick"}
                                        >
                                            <CheckCircle2 className={`h-6 w-6 ${u.isVerified ? 'fill-current' : ''}`} />
                                        </motion.button>
                                    </td>
                                    <td className="px-10 py-8 text-right">
                                        <div className="flex items-center justify-end gap-3">
                                            <motion.button
                                                whileHover={{ scale: 1.1, color: "#eab308" }}
                                                onClick={() => handleModeration(u.id, "BAN")}
                                                className="p-3 text-gray-700 transition-colors"
                                                title="Initiate Restriction"
                                            >
                                                <Ban className="h-6 w-6" />
                                            </motion.button>
                                            <motion.button
                                                whileHover={{ scale: 1.1, color: "#ef4444" }}
                                                onClick={() => handleModeration(u.id, "DELETE")}
                                                className="p-3 text-gray-700 transition-colors"
                                                title="Full Purge"
                                            >
                                                <Trash2 className="h-6 w-6" />
                                            </motion.button>
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
}
