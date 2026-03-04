"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import {
  DollarSign,
  TrendingUp,
  Users,
  Percent,
  Activity,
  RefreshCw,
  Download,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  PhoneCall,
  CreditCard,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts";

// Types for dashboard data
interface DashboardData {
  totalRevenue: number;
  totalTransactions: number;
  monthlyRevenue: number;
  todayRevenue: number;
  yesterdayRevenue: number;
  activeSubscribers: number;
  silverCount: number;
  goldCount: number;
  platinumCount: number;
  conversionRate: number;
  planDistribution: { status: string; count: number }[];
  revenueTrend: { date: string; amount: number }[];
  totalLeadClicks: number;
  monthlyLeadClicks: number;
  recentTransactions: Transaction[];
}

interface Transaction {
  id: string;
  orderId: string;
  userName: string;
  userEmail: string;
  amount: number;
  status: string;
  paymentMethod: string | null;
  createdAt: string;
}

interface SalesDashboardClientProps {
  userName: string;
}

// Chart colors
const COLORS = {
  gold: "#D4AF37",
  goldLight: "#F5D76E",
  goldDark: "#B8860B",
  silver: "#C0C0C0",
  platinum: "#E5E4E2",
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
};

const PLAN_COLORS: Record<string, string> = {
  FREE: "#6B7280",
  SILVER: "#C0C0C0",
  GOLD: "#D4AF37",
  PLATINUM: "#E5E4E2",
};

export default function SalesDashboardClient({ userName }: SalesDashboardClientProps) {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Transaction[]>([]);
  const [searching, setSearching] = useState(false);

  // Fetch dashboard data
  const fetchData = useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    try {
      const response = await fetch("/api/admin/stats");
      const result = await response.json();
      if (result.success) {
        setData(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Search transactions
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    try {
      const response = await fetch(`/api/admin/transactions?q=${encodeURIComponent(searchQuery)}`);
      const result = await response.json();
      if (result.success) {
        setSearchResults(result.data.transactions);
      }
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setSearching(false);
    }
  };

  // Export to CSV
  const handleExport = () => {
    if (!data) return;

    const csvContent = [
      ["Order ID", "User Name", "Email", "Amount", "Status", "Payment Method", "Date"].join(","),
      ...data.recentTransactions.map((t) =>
        [t.orderId, t.userName, t.userEmail, t.amount, t.status, t.paymentMethod || "", t.createdAt].join(",")
      ),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `sales_report_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
  };

  // Format currency (IDR)
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Calculate revenue growth
  const revenueGrowth = data
    ? ((data.todayRevenue - data.yesterdayRevenue) / (data.yesterdayRevenue || 1)) * 100
    : 0;

  // Get status badge
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "SETTLEMENT":
        return (
          <span className="flex items-center gap-1 text-green-400">
            <CheckCircle2 className="h-3 w-3" /> Success
          </span>
        );
      case "PENDING":
        return (
          <span className="flex items-center gap-1 text-yellow-400">
            <Clock className="h-3 w-3" /> Pending
          </span>
        );
      case "DENIED":
      case "EXPIRED":
        return (
          <span className="flex items-center gap-1 text-red-400">
            <XCircle className="h-3 w-3" /> {status}
          </span>
        );
      default:
        return <span className="text-gray-400">{status}</span>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-deep-black flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="h-8 w-8 text-metallic-gold animate-spin" />
          <p className="text-gray-500">Loading sales data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-deep-black text-soft-white p-6 md:p-12 w-full max-w-[1600px] mx-auto pt-32 pb-24">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-end mb-12 gap-6"
      >
        <div>
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase italic">
            Sales <span className="text-luxury-gradient">Dashboard</span>
          </h1>
          <p className="text-gray-500 mt-2 font-medium flex items-center gap-2 uppercase tracking-[0.2em] text-xs">
            <Activity className="h-4 w-4 text-metallic-gold" /> Welcome back, {userName}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
          {/* Search */}
          <div className="relative w-full sm:w-72 group">
            <input
              type="text"
              placeholder="Search order ID or user..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              className="w-full bg-white/[0.03] backdrop-blur-2xl border border-white/10 rounded-2xl pl-12 pr-4 py-3 text-sm focus:outline-none focus:border-metallic-gold transition-all"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-600 group-focus-within:text-metallic-gold transition-colors" />
          </div>

          {/* Refresh Button */}
          <button
            onClick={() => fetchData(true)}
            disabled={refreshing}
            className="p-3 rounded-2xl bg-white/[0.03] hover:bg-white/[0.08] border border-white/10 hover:border-metallic-gold/30 transition-all disabled:opacity-50"
          >
            <RefreshCw className={`h-5 w-5 text-gray-400 ${refreshing ? "animate-spin text-metallic-gold" : ""}`} />
          </button>

          {/* Export Button */}
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-metallic-gold/10 hover:bg-metallic-gold/20 border border-metallic-gold/30 text-metallic-gold transition-all"
          >
            <Download className="h-4 w-4" />
            <span className="text-sm font-medium">Export</span>
          </button>
        </div>
      </motion.div>

      {/* Revenue Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
      >
        {/* Total Revenue */}
        <div className="glass-card rounded-[2rem] p-6 group hover:border-metallic-gold/30 transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-metallic-gold/10 text-metallic-gold">
              <DollarSign className="h-5 w-5" />
            </div>
            {revenueGrowth !== 0 && (
              <div
                className={`flex items-center gap-1 text-sm font-medium ${
                  revenueGrowth > 0 ? "text-green-400" : "text-red-400"
                }`}
              >
                {revenueGrowth > 0 ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : (
                  <ArrowDownRight className="h-4 w-4" />
                )}
                {Math.abs(revenueGrowth).toFixed(1)}%
              </div>
            )}
          </div>
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Total Revenue</p>
          <h2 className="text-2xl font-black mt-1 tracking-tight">{formatCurrency(data?.totalRevenue || 0)}</h2>
          <p className="text-xs text-gray-600 mt-2">{data?.totalTransactions || 0} transactions</p>
        </div>

        {/* Monthly Revenue (MRR) */}
        <div
          className={`glass-card rounded-[2rem] p-6 group hover:border-metallic-gold/30 transition-all ${
            revenueGrowth > 0 ? "shadow-[0_0_30px_rgba(34,197,94,0.1)]" : ""
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-green-500/10 text-green-500">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Monthly Revenue</p>
          <h2 className="text-2xl font-black mt-1 tracking-tight">{formatCurrency(data?.monthlyRevenue || 0)}</h2>
          <p className="text-xs text-gray-600 mt-2">This month</p>
        </div>

        {/* Active Subscribers */}
        <div className="glass-card rounded-[2rem] p-6 group hover:border-metallic-gold/30 transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
              <Users className="h-5 w-5" />
            </div>
          </div>
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Active Subscribers</p>
          <h2 className="text-2xl font-black mt-1 tracking-tight">{data?.activeSubscribers || 0}</h2>
          <p className="text-xs text-gray-600 mt-2">
            <span className="text-silver">{data?.silverCount || 0} Silver</span> •{" "}
            <span className="text-metallic-gold">{data?.goldCount || 0} Gold</span> •{" "}
            <span className="text-platinum">{data?.platinumCount || 0} Platinum</span>
          </p>
        </div>

        {/* Conversion Rate */}
        <div className="glass-card rounded-[2rem] p-6 group hover:border-metallic-gold/30 transition-all">
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-500">
              <Percent className="h-5 w-5" />
            </div>
          </div>
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.2em]">Conversion Rate</p>
          <h2 className="text-2xl font-black mt-1 tracking-tight">{data?.conversionRate || 0}%</h2>
          <p className="text-xs text-gray-600 mt-2">Free → Premium</p>
        </div>
      </motion.div>

      {/* Lead Tracking - The "Money" Data */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-12"
      >
        <div className="glass-gold-card rounded-[2rem] p-8 gold-gleam">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="p-4 rounded-2xl bg-metallic-gold/20 text-metallic-gold">
                <PhoneCall className="h-8 w-8" />
              </div>
              <div>
                <p className="text-[10px] font-black text-metallic-gold/70 uppercase tracking-[0.2em]">
                  Lead Tracking
                </p>
                <h2 className="text-3xl font-black tracking-tight text-metallic-gold">
                  {data?.totalLeadClicks || 0}
                </h2>
                <p className="text-xs text-gray-500">Total WhatsApp Clicks</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-400">This Month</p>
              <p className="text-xl font-bold text-metallic-gold">+{data?.monthlyLeadClicks || 0} leads</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
        {/* Revenue Trend Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-2 glass-card rounded-[2rem] p-8"
        >
          <h3 className="text-lg font-black uppercase tracking-tight mb-6">Revenue Trend (30 Days)</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.revenueTrend || []}>
                <defs>
                  <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={COLORS.gold} stopOpacity={0.3} />
                    <stop offset="95%" stopColor={COLORS.gold} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
                <XAxis
                  dataKey="date"
                  stroke="#666"
                  fontSize={11}
                  tickFormatter={(value: string) => new Date(value).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
                />
                <YAxis
                  stroke="#666"
                  fontSize={11}
                  tickFormatter={(value: number) => `Rp ${(value / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0a0a0a",
                    border: "1px solid #333",
                    borderRadius: "12px",
                  }}
                  labelStyle={{ color: "#888" }}
                  formatter={(value: number | undefined) => [value ? formatCurrency(value) : "0", "Revenue"]}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke={COLORS.gold}
                  strokeWidth={2}
                  fill="url(#goldGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Subscription Distribution Pie Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card rounded-[2rem] p-8"
        >
          <h3 className="text-lg font-black uppercase tracking-tight mb-6">Subscriber Distribution</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.planDistribution || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                  dataKey="count"
                  nameKey="status"
                >
                  {(data?.planDistribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PLAN_COLORS[entry.status] || "#666"} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0a0a0a",
                    border: "1px solid #333",
                    borderRadius: "12px",
                  }}
                  formatter={(value: number | undefined, name: string | undefined) => [value || 0, name || ""]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-4">
            {data?.planDistribution.map((item) => (
              <div key={item.status} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: PLAN_COLORS[item.status] || "#666" }}
                />
                <span className="text-xs text-gray-400">{item.status}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Search Results */}
      {searchResults.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <div className="glass-card rounded-[2rem] overflow-hidden">
            <div className="p-6 border-b border-white/5">
              <h3 className="text-lg font-black uppercase tracking-tight">
                Search Results ({searchResults.length})
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-black/40 text-gray-600 uppercase text-[10px] font-black tracking-[0.2em]">
                  <tr>
                    <th className="px-6 py-4">Order ID</th>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Amount</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {searchResults.map((t) => (
                    <tr key={t.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4 font-mono text-sm text-metallic-gold">{t.orderId}</td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-medium">{t.userName}</p>
                          <p className="text-xs text-gray-500">{t.userEmail}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-medium">{formatCurrency(t.amount)}</td>
                      <td className="px-6 py-4 text-sm">{getStatusBadge(t.status)}</td>
                      <td className="px-6 py-4 text-sm text-gray-400">{formatDate(t.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* Recent Transactions Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-card rounded-[2rem] overflow-hidden"
      >
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <h3 className="text-lg font-black uppercase tracking-tight">Recent Transactions</h3>
          <p className="text-xs text-gray-500 uppercase tracking-widest">Last 10 transactions</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-black/40 text-gray-600 uppercase text-[10px] font-black tracking-[0.2em]">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Package</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {data?.recentTransactions.map((t) => (
                <motion.tr
                  key={t.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-white/[0.02] transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-800 to-black border border-white/10 flex items-center justify-center font-bold text-metallic-gold/50">
                        {t.userName[0]?.toUpperCase() || "?"}
                      </div>
                      <div>
                        <p className="font-medium">{t.userName}</p>
                        <p className="text-xs text-gray-500">{t.userEmail}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-gray-500" />
                      <span className="text-sm">{t.paymentMethod || "N/A"}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium">{formatCurrency(t.amount)}</td>
                  <td className="px-6 py-4 text-sm">{getStatusBadge(t.status)}</td>
                  <td className="px-6 py-4 text-sm text-gray-400">{formatDate(t.createdAt)}</td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  );
}
