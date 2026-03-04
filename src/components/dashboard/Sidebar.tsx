"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Store,
  Users,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Shield,
  Ticket,
  QrCode,
  FileText,
  Crown,
  Megaphone,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  badge?: number;
}

interface SidebarProps {
  items: SidebarItem[];
  role: "admin" | "owner";
}

export default function Sidebar({ items, role }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  const adminItems: SidebarItem[] = [
    { label: "Dashboard", href: "/dashboard/admin", icon: <LayoutDashboard className="h-5 w-5" /> },
    { label: "Venues", href: "/dashboard/admin/venues", icon: <Store className="h-5 w-5" /> },
    { label: "Users", href: "/dashboard/admin/users", icon: <Users className="h-5 w-5" /> },
    { label: "Analytics", href: "/dashboard/admin/analytics", icon: <BarChart3 className="h-5 w-5" /> },
    { label: "Ads Management", href: "/dashboard/admin/ads", icon: <Megaphone className="h-5 w-5" />, badge: 3 },
  ];

  const ownerItems: SidebarItem[] = [
    { label: "Dashboard", href: "/dashboard/owner", icon: <LayoutDashboard className="h-5 w-5" /> },
    { label: "Bookings", href: "/dashboard/owner/bookings", icon: <Ticket className="h-5 w-5" />, badge: 5 },
    { label: "QR Scanner", href: "/dashboard/owner/scanner", icon: <QrCode className="h-5 w-5" /> },
    { label: "Reports", href: "/dashboard/owner/reports", icon: <FileText className="h-5 w-5" /> },
    { label: "Settings", href: "/dashboard/owner/settings", icon: <Settings className="h-5 w-5" /> },
  ];

  const menuItems = role === "admin" ? adminItems : ownerItems;

  return (
    <motion.aside
      initial={false}
      animate={{ width: isCollapsed ? 80 : 280 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="fixed left-0 top-0 h-screen bg-deep-black border-r border-gray-800 z-50 flex flex-col"
    >
      {/* Logo */}
      <div className="p-6 border-b border-gray-800">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-metallic-gold to-yellow-400 rounded-xl flex items-center justify-center">
            <Crown className="h-6 w-6 text-deep-black" />
          </div>
          <AnimatePresence>
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="font-bold text-xl text-soft-white"
              >
                AfterNight
              </motion.span>
            )}
          </AnimatePresence>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative group",
                isActive
                  ? "bg-metallic-gold/10 text-metallic-gold"
                  : "text-gray-400 hover:bg-white/5 hover:text-soft-white"
              )}
            >
              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  className="absolute left-0 w-1 h-8 bg-metallic-gold rounded-r-full"
                />
              )}
              <span className={cn(isActive ? "text-metallic-gold" : "")}>
                {item.icon}
              </span>
              <AnimatePresence>
                {!isCollapsed && (
                  <motion.span
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="flex-1 font-medium"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
              {item.badge && !isCollapsed && (
                <span className="px-2 py-0.5 bg-metallic-gold text-deep-black text-xs font-bold rounded-full">
                  {item.badge}
                </span>
              )}
              {item.badge && isCollapsed && (
                <span className="absolute top-2 right-2 w-2 h-2 bg-metallic-gold rounded-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Role Badge & Collapse */}
      <div className="p-4 border-t border-gray-800">
        {role === "admin" ? (
          <div className={cn(
            "flex items-center gap-3 px-4 py-2 rounded-lg bg-purple-500/10 border border-purple-500/20 mb-4",
            isCollapsed && "justify-center"
          )}>
            <Shield className="h-4 w-4 text-purple-400" />
            <AnimatePresence>
              {!isCollapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs font-medium text-purple-400"
                >
                  Super Admin
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <div className={cn(
            "flex items-center gap-3 px-4 py-2 rounded-lg bg-metallic-gold/10 border border-metallic-gold/20 mb-4",
            isCollapsed && "justify-center"
          )}>
            <Store className="h-4 w-4 text-metallic-gold" />
            <AnimatePresence>
              {!isCollapsed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs font-medium text-metallic-gold"
                >
                  Venue Owner
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Collapse Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-gray-500 hover:bg-white/5 hover:text-soft-white transition-colors"
        >
          {isCollapsed ? (
            <ChevronRight className="h-5 w-5" />
          ) : (
            <>
              <ChevronLeft className="h-5 w-5" />
              <span className="text-sm">Collapse</span>
            </>
          )}
        </button>
      </div>
    </motion.aside>
  );
}
