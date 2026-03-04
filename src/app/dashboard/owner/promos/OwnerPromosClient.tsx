"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Crown,
  Sparkles,
  Zap,
  Star,
  Plus,
  X,
  Calendar,
  Eye,
  MousePointer,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Ad Package definitions
const AD_PACKAGES = [
  {
    tier: "basic",
    name: "Basic",
    price: 299000,
    duration: 30,
    features: [
      "Basic listing in search",
      "Standard support",
      "1 Promo per month",
    ],
    icon: Star,
    color: "text-gray-400",
  },
  {
    tier: "silver",
    name: "Silver",
    price: 599000,
    duration: 30,
    features: [
      "Featured in search results",
      "Priority support",
      "3 Promos per month",
      "Basic analytics",
    ],
    icon: Sparkles,
    color: "text-silver-400",
  },
  {
    tier: "gold",
    name: "Gold",
    price: 999000,
    duration: 30,
    features: [
      "Top placement in search",
      "Dedicated support",
      "Unlimited promos",
      "Advanced analytics",
      "Featured in homepage",
    ],
    icon: Crown,
    color: "text-metallic-gold",
  },
  {
    tier: "platinum",
    name: "Platinum",
    price: 1999000,
    duration: 30,
    features: [
      "Exclusive homepage banner",
      "24/7 priority support",
      "Unlimited promos",
      "Full analytics dashboard",
      "Verified badge",
      "API access",
    ],
    icon: Zap,
    color: "text-purple-400",
  },
];

// Format currency
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function OwnerPromosClient() {
  const [showModal, setShowModal] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);

  // Mock current package (in real app, fetch from API)
  const currentPackage = "free";

  const handleSubscribe = async (tier: string) => {
    setSelectedPackage(tier);
    // In real app, call Midtrans API to create payment
    // const response = await fetch('/api/payment/checkout', { ... });
    alert(`Subscribing to ${tier} package! (Demo)`);
    setShowModal(false);
  };

  return (
    <div className="min-h-screen bg-deep-black text-soft-white p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Ads & Promotions</h1>
        <p className="text-gray-400">Boost your venue visibility with premium packages</p>
      </div>

      {/* Current Package Status */}
      {currentPackage !== "free" && (
        <div className="mb-8 p-6 bg-gradient-to-r from-metallic-gold/10 to-purple-600/10 rounded-2xl border border-metallic-gold/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-metallic-gold text-sm font-medium mb-1">Current Package</p>
              <h3 className="text-2xl font-bold text-soft-white uppercase">{currentPackage}</h3>
            </div>
            <div className="text-right">
              <p className="text-gray-400 text-sm">Days remaining</p>
              <p className="text-2xl font-bold text-metallic-gold">15</p>
            </div>
          </div>
        </div>
      )}

      {/* Ad Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
        {AD_PACKAGES.map((pkg, idx) => {
          const Icon = pkg.icon;
          const isCurrent = currentPackage === pkg.tier;
          
          return (
            <motion.div
              key={pkg.tier}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={cn(
                "relative rounded-2xl p-6 border transition-all",
                isCurrent
                  ? "bg-metallic-gold/10 border-metallic-gold"
                  : "bg-obsidian border-gray-800 hover:border-gray-700"
              )}
            >
              {/* Recommended Badge */}
              {pkg.tier === "gold" && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-metallic-gold text-deep-black text-xs font-bold rounded-full">
                  RECOMMENDED
                </div>
              )}

              {/* Icon */}
              <div className={cn("mb-4", pkg.color)}>
                <Icon className="h-10 w-10" />
              </div>

              {/* Name & Price */}
              <h3 className="text-xl font-bold text-soft-white mb-1">{pkg.name}</h3>
              <p className="text-2xl font-bold text-metallic-gold mb-1">
                {formatCurrency(pkg.price)}
              </p>
              <p className="text-gray-500 text-sm mb-4">/{pkg.duration} days</p>

              {/* Features */}
              <ul className="space-y-2 mb-6">
                {pkg.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-gray-400">
                    <Sparkles className="h-4 w-4 text-metallic-gold flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>

              {/* Subscribe Button */}
              <button
                onClick={() => handleSubscribe(pkg.tier)}
                disabled={isCurrent}
                className={cn(
                  "w-full py-3 rounded-xl font-bold transition-all",
                  isCurrent
                    ? "bg-gray-700 text-gray-500 cursor-not-allowed"
                    : pkg.tier === "platinum"
                    ? "bg-purple-600 hover:bg-purple-500 text-white"
                    : "bg-metallic-gold hover:bg-yellow-400 text-deep-black"
                )}
              >
                {isCurrent ? "Current Plan" : "Subscribe"}
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* Performance Stats */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold mb-6">Ad Performance</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-obsidian rounded-xl p-6 border border-gray-800"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-metallic-gold/10 rounded-lg">
                <Eye className="h-5 w-5 text-metallic-gold" />
              </div>
              <span className="text-gray-400">Total Impressions</span>
            </div>
            <p className="text-3xl font-bold text-soft-white">12,450</p>
            <p className="text-green-400 text-sm mt-1">+15% this week</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-obsidian rounded-xl p-6 border border-gray-800"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-metallic-gold/10 rounded-lg">
                <MousePointer className="h-5 w-5 text-metallic-gold" />
              </div>
              <span className="text-gray-400">Total Clicks</span>
            </div>
            <p className="text-3xl font-bold text-soft-white">892</p>
            <p className="text-green-400 text-sm mt-1">+8% this week</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-obsidian rounded-xl p-6 border border-gray-800"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-metallic-gold/10 rounded-lg">
                <TrendingUp className="h-5 w-5 text-metallic-gold" />
              </div>
              <span className="text-gray-400">Click-through Rate</span>
            </div>
            <p className="text-3xl font-bold text-soft-white">7.16%</p>
            <p className="text-green-400 text-sm mt-1">+2% this week</p>
          </motion.div>
        </div>
      </div>

      {/* Create Promo Button */}
      <div className="flex justify-end">
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-metallic-gold text-deep-black font-bold rounded-xl hover:bg-yellow-400 transition-colors"
        >
          <Plus className="h-5 w-5" />
          Create New Promo
        </button>
      </div>

      {/* Promo Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-obsidian rounded-2xl p-6 border border-gray-700 m-4 w-full max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-soft-white">Create New Promo</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-2 hover:bg-white/10 rounded-lg"
                >
                  <X className="h-5 w-5 text-gray-400" />
                </button>
              </div>

              {/* Form */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Promo Title</label>
                  <input
                    type="text"
                    placeholder="e.g., Free Drink with Entry"
                    className="w-full px-4 py-3 bg-black/40 border border-gray-700 rounded-xl text-soft-white focus:border-metallic-gold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Description</label>
                  <textarea
                    placeholder="Describe your promo..."
                    rows={3}
                    className="w-full px-4 py-3 bg-black/40 border border-gray-700 rounded-xl text-soft-white focus:border-metallic-gold focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Start Date</label>
                    <input
                      type="date"
                      className="w-full px-4 py-3 bg-black/40 border border-gray-700 rounded-xl text-soft-white focus:border-metallic-gold focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">End Date</label>
                    <input
                      type="date"
                      className="w-full px-4 py-3 bg-black/40 border border-gray-700 rounded-xl text-soft-white focus:border-metallic-gold focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Badge (Optional)</label>
                  <select className="w-full px-4 py-3 bg-black/40 border border-gray-700 rounded-xl text-soft-white focus:border-metallic-gold focus:outline-none">
                    <option value="">No badge</option>
                    <option value="Limited Time">Limited Time</option>
                    <option value="Member Only">Member Only</option>
                    <option value="New">New</option>
                    <option value="Hot">Hot</option>
                  </select>
                </div>

                <button
                  onClick={() => setShowModal(false)}
                  className="w-full py-4 bg-metallic-gold text-deep-black font-bold rounded-xl hover:bg-yellow-400 transition-colors"
                >
                  Create Promo
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
