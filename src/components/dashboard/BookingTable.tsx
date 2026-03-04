"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Users,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  MoreHorizontal,
  QrCode,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Types
interface Booking {
  id: string;
  userName: string;
  userImage?: string;
  tableType: string;
  date: string;
  time: string;
  guestCount: number;
  status: "pending" | "confirmed" | "checked_in" | "completed" | "cancelled";
  paymentStatus: "pending" | "paid" | "failed";
  amount: number;
}

interface BookingTableProps {
  bookings: Booking[];
  onCheckIn?: (bookingId: string) => void;
  onViewQR?: (bookingId: string) => void;
}

const statusConfig = {
  pending: { label: "Pending", color: "text-yellow-400", bg: "bg-yellow-400/10", icon: AlertCircle },
  confirmed: { label: "Confirmed", color: "text-blue-400", bg: "bg-blue-400/10", icon: Clock },
  checked_in: { label: "Checked In", color: "text-green-400", bg: "bg-green-400/10", icon: CheckCircle },
  completed: { label: "Completed", color: "text-gray-400", bg: "bg-gray-400/10", icon: CheckCircle },
  cancelled: { label: "Cancelled", color: "text-red-400", bg: "bg-red-400/10", icon: XCircle },
};

const paymentStatusConfig = {
  pending: { label: "Pending", color: "text-yellow-400" },
  paid: { label: "Paid", color: "text-green-400" },
  failed: { label: "Failed", color: "text-red-400" },
};

// Format currency
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
};

export default function BookingTable({
  bookings,
  onCheckIn,
  onViewQR,
}: BookingTableProps) {
  const [filter, setFilter] = useState<string>("all");

  const filteredBookings = filter === "all"
    ? bookings
    : bookings.filter((b) => b.status === filter);

  return (
    <div className="bg-obsidian rounded-2xl border border-gray-800 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-800 flex items-center justify-between">
        <h3 className="font-bold text-soft-white">Recent Bookings</h3>
        
        {/* Filter */}
        <div className="flex gap-2">
          {["all", "pending", "confirmed", "checked_in", "completed"].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                filter === status
                  ? "bg-metallic-gold/20 text-metallic-gold border border-metallic-gold/30"
                  : "text-gray-400 hover:bg-white/5"
              )}
            >
              {status === "all" ? "All" : statusConfig[status as keyof typeof statusConfig]?.label || status}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="text-left p-4 text-gray-400 font-medium text-xs uppercase tracking-wider">
                Guest
              </th>
              <th className="text-left p-4 text-gray-400 font-medium text-xs uppercase tracking-wider">
                Table
              </th>
              <th className="text-left p-4 text-gray-400 font-medium text-xs uppercase tracking-wider">
                Date & Time
              </th>
              <th className="text-left p-4 text-gray-400 font-medium text-xs uppercase tracking-wider">
                Guests
              </th>
              <th className="text-left p-4 text-gray-400 font-medium text-xs uppercase tracking-wider">
                Payment
              </th>
              <th className="text-left p-4 text-gray-400 font-medium text-xs uppercase tracking-wider">
                Status
              </th>
              <th className="text-left p-4 text-gray-400 font-medium text-xs uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {filteredBookings.map((booking, idx) => {
              const StatusIcon = statusConfig[booking.status].icon;
              
              return (
                <motion.tr
                  key={booking.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="border-b border-gray-800/50 hover:bg-white/5 transition-colors"
                >
                  {/* Guest */}
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gray-800 overflow-hidden">
                        {booking.userImage ? (
                          <img
                            src={booking.userImage}
                            alt={booking.userName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-500">
                            {booking.userName.charAt(0)}
                          </div>
                        )}
                      </div>
                      <span className="font-medium text-soft-white">{booking.userName}</span>
                    </div>
                  </td>

                  {/* Table Type */}
                  <td className="p-4">
                    <span className="text-gray-300 capitalize">{booking.tableType}</span>
                  </td>

                  {/* Date & Time */}
                  <td className="p-4">
                    <div>
                      <p className="text-soft-white">{booking.date}</p>
                      <p className="text-gray-500 text-sm">{booking.time}</p>
                    </div>
                  </td>

                  {/* Guest Count */}
                  <td className="p-4">
                    <div className="flex items-center gap-1 text-gray-300">
                      <Users className="h-4 w-4" />
                      {booking.guestCount}
                    </div>
                  </td>

                  {/* Payment Status */}
                  <td className="p-4">
                    <div>
                      <span className={cn(
                        "text-sm font-medium",
                        paymentStatusConfig[booking.paymentStatus].color
                      )}>
                        {paymentStatusConfig[booking.paymentStatus].label}
                      </span>
                      <p className="text-gray-500 text-xs">{formatCurrency(booking.amount)}</p>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="p-4">
                    <span className={cn(
                      "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium",
                      statusConfig[booking.status].bg,
                      statusConfig[booking.status].color
                    )}>
                      <StatusIcon className="h-3 w-3" />
                      {statusConfig[booking.status].label}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {booking.status === "confirmed" && booking.paymentStatus === "paid" && (
                        <button
                          onClick={() => onCheckIn?.(booking.id)}
                          className="px-3 py-1.5 bg-green-500/20 text-green-400 rounded-lg text-xs font-medium hover:bg-green-500/30 transition-colors"
                        >
                          Check In
                        </button>
                      )}
                      <button
                        onClick={() => onViewQR?.(booking.id)}
                        className="p-1.5 text-gray-400 hover:text-metallic-gold transition-colors"
                        title="View QR"
                      >
                        <QrCode className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Empty State */}
      {filteredBookings.length === 0 && (
        <div className="p-8 text-center text-gray-500">
          <p>No bookings found</p>
        </div>
      )}
    </div>
  );
}
