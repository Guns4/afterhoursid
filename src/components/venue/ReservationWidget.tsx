/**
 * Reservation Widget
 * Glassmorphism sticky booking widget with scarcity logic
 */

"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, Clock, Users, ChevronDown, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ReservationWidgetProps {
  venueId: string;
  venueName: string;
  priceRange?: {
    min: number;
    max: number;
  };
  className?: string;
}

// Table types with pricing
const TABLE_TYPES = [
  { type: "REGULAR", label: "Regular", icon: "🪑", price: 150000 },
  { type: "VIP", label: "VIP Sofa", icon: "👑", price: 500000 },
  { type: "CABIN", label: "Cabin", icon: "🚪", price: 750000 },
  { type: "BOOTH", label: "Booth", icon: "🛋️", price: 1000000 },
];

// Time slots
const TIME_SLOTS = [
  "18:00", "19:00", "20:00", "21:00", "22:00", "23:00", "00:00", "01:00"
];

export default function ReservationWidget({
  venueId,
  venueName,
  priceRange,
  className,
}: ReservationWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [step, setStep] = useState<"date" | "table" | "details" | "confirm">("date");
  const [scarcityData, setScarcityData] = useState<{
    vipLeft: number;
    regularLeft: number;
  }>({ vipLeft: 3, regularLeft: 8 });
  
  // Form state
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>("21:00");
  const [selectedTable, setSelectedTable] = useState<string>("REGULAR");
  const [guestCount, setGuestCount] = useState<number>(2);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Simulate fetching scarcity data
  useEffect(() => {
    if (isOpen) {
      // In production, fetch from API
      setScarcityData({
        vipLeft: Math.floor(Math.random() * 4) + 1,
        regularLeft: Math.floor(Math.random() * 10) + 3,
      });
    }
  }, [isOpen]);

  // Handle booking submission
  const handleSubmit = async () => {
    if (!selectedDate || !guestName || !guestPhone) {
      setError("Please fill in all required fields");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          venueId,
          tableType: selectedTable,
          guestCount,
          bookingDate: selectedDate.toISOString(),
          bookingTime: selectedTime,
          duration: 3,
          guestName,
          guestPhone,
          guestEmail: guestEmail || undefined,
          notes: notes || undefined,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Booking failed");
      }

      // If payment token available, redirect to payment
      if (data.payment?.redirectUrl) {
        window.location.href = data.payment.redirectUrl;
      } else {
        // Otherwise show confirmation
        setStep("confirm");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Get tomorrow's date as minimum
  const minDate = new Date();
  minDate.setDate(minDate.getDate() + 1);

  // Format currency
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  // Scarcity message
  const getScarcityMessage = () => {
    if (selectedTable === "VIP") {
      if (scarcityData.vipLeft <= 1) {
        return { text: "Hanya 1 meja VIP tersisa!", urgent: true };
      }
      return { text: `Hanya ${scarcityData.vipLeft} meja VIP tersisa!`, urgent: false };
    }
    if (scarcityData.regularLeft <= 3) {
      return { text: `Hanya ${scarcityData.regularLeft} meja tersisa!`, urgent: scarcityData.regularLeft <= 1 };
    }
    return null;
  };

  const scarcity = getScarcityMessage();

  return (
    <>
      {/* Sticky Trigger Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className={cn(
          "fixed bottom-6 right-6 z-40",
          "bg-gradient-to-r from-amber-500 to-yellow-400",
          "text-black font-bold px-6 py-4 rounded-full",
          "shadow-lg shadow-amber-500/30",
          "border-2 border-amber-300",
          "hover:shadow-amber-500/50 hover:scale-105",
          "transition-all duration-300",
          "flex items-center gap-2",
          className
        )}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <Calendar className="w-5 h-5" />
        <span>BOOK A TABLE</span>
      </motion.button>

      {/* Modal/Drawer */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />

            {/* Drawer */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className={cn(
                "fixed bottom-0 left-0 right-0 z-50",
                "max-h-[90vh] overflow-y-auto",
                "bg-zinc-900/90 backdrop-blur-xl",
                "border-t border-amber-500/30",
                "rounded-t-3xl",
                "shadow-2xl shadow-black"
              )}
            >
              {/* Header */}
              <div className="sticky top-0 bg-zinc-900/95 backdrop-blur-xl px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    Reservasi {venueName}
                  </h2>
                  <p className="text-zinc-400 text-sm">
                    {step === "confirm" ? "Konfirmasi" : "Pilih tanggal & meja"}
                  </p>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 rounded-full hover:bg-zinc-800 transition-colors"
                >
                  <X className="w-5 h-5 text-zinc-400" />
                </button>
              </div>

              {/* Scarcity Banner */}
              {scarcity && step !== "confirm" && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "mx-6 mt-4 px-4 py-2 rounded-lg text-center text-sm font-semibold",
                    scarcity.urgent
                      ? "bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse"
                      : "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                  )}
                >
                  🔥 {scarcity.text}
                </motion.div>
              )}

              {/* Content */}
              <div className="p-6">
                {step === "confirm" ? (
                  <div className="text-center py-8">
                    <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-4xl">✅</span>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-2">
                      Reservasi Berhasil!
                    </h3>
                    <p className="text-zinc-400 mb-4">
                      Konfirmasi telah dikirim ke WhatsApp Anda
                    </p>
                    <button
                      onClick={() => setIsOpen(false)}
                      className="bg-amber-500 text-black font-bold px-8 py-3 rounded-full"
                    >
                      Tutup
                    </button>
                  </div>
                ) : (
                  <>
                    {/* Step 1: Date & Time */}
                    <div className="space-y-6">
                      {/* Date Picker */}
                      <div>
                        <label className="text-zinc-400 text-sm mb-2 block">
                          Tanggal
                        </label>
                        <input
                          type="date"
                          min={minDate.toISOString().split("T")[0]}
                          value={selectedDate?.toISOString().split("T")[0] || ""}
                          onChange={(e) => setSelectedDate(new Date(e.target.value))}
                          className={cn(
                            "w-full bg-zinc-800/50 border border-zinc-700 rounded-xl",
                            "px-4 py-3 text-white",
                            "focus:border-amber-500 focus:ring-1 focus:ring-amber-500",
                            "transition-colors"
                          )}
                        />
                      </div>

                      {/* Time Slots */}
                      <div>
                        <label className="text-zinc-400 text-sm mb-2 block">
                          Jam
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                          {TIME_SLOTS.map((time) => (
                            <button
                              key={time}
                              onClick={() => setSelectedTime(time)}
                              className={cn(
                                "px-3 py-2 rounded-lg text-sm font-medium transition-all",
                                selectedTime === time
                                  ? "bg-amber-500 text-black"
                                  : "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                              )}
                            >
                              {time}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Table Type */}
                      <div>
                        <label className="text-zinc-400 text-sm mb-2 block">
                          Tipe Meja
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          {TABLE_TYPES.map((table) => (
                            <button
                              key={table.type}
                              onClick={() => setSelectedTable(table.type)}
                              className={cn(
                                "p-4 rounded-xl border transition-all text-left",
                                selectedTable === table.type
                                  ? "border-amber-500 bg-amber-500/10"
                                  : "border-zinc-700 bg-zinc-800/30 hover:border-zinc-600"
                              )}
                            >
                              <div className="flex items-center gap-2 mb-1">
                                <span>{table.icon}</span>
                                <span className="font-semibold text-white">
                                  {table.label}
                                </span>
                              </div>
                              <div className="text-amber-400 text-sm">
                                {formatPrice(table.price)}
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Guest Count */}
                      <div>
                        <label className="text-zinc-400 text-sm mb-2 block">
                          Jumlah Tamu
                        </label>
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                            className="w-10 h-10 rounded-full bg-zinc-800 text-white flex items-center justify-center"
                          >
                            -
                          </button>
                          <span className="text-white font-semibold text-xl w-8 text-center">
                            {guestCount}
                          </span>
                          <button
                            onClick={() => setGuestCount(Math.min(20, guestCount + 1))}
                            className="w-10 h-10 rounded-full bg-zinc-800 text-white flex items-center justify-center"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      {/* Guest Details */}
                      <div className="space-y-3 pt-4 border-t border-zinc-800">
                        <input
                          type="text"
                          placeholder="Nama Lengkap *"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          className={cn(
                            "w-full bg-zinc-800/50 border border-zinc-700 rounded-xl",
                            "px-4 py-3 text-white placeholder:text-zinc-500",
                            "focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                          )}
                        />
                        <input
                          type="tel"
                          placeholder="Nomor WhatsApp *"
                          value={guestPhone}
                          onChange={(e) => setGuestPhone(e.target.value)}
                          className={cn(
                            "w-full bg-zinc-800/50 border border-zinc-700 rounded-xl",
                            "px-4 py-3 text-white placeholder:text-zinc-500",
                            "focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                          )}
                        />
                        <input
                          type="email"
                          placeholder="Email (opsional)"
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                          className={cn(
                            "w-full bg-zinc-800/50 border border-zinc-700 rounded-xl",
                            "px-4 py-3 text-white placeholder:text-zinc-500",
                            "focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                          )}
                        />
                        <textarea
                          placeholder="Catatan khusus (opsional)"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          rows={2}
                          className={cn(
                            "w-full bg-zinc-800/50 border border-zinc-700 rounded-xl",
                            "px-4 py-3 text-white placeholder:text-zinc-500 resize-none",
                            "focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                          )}
                        />
                      </div>

                      {/* Error Message */}
                      {error && (
                        <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-xl text-sm">
                          {error}
                        </div>
                      )}

                      {/* Submit Button */}
                      <button
                        onClick={handleSubmit}
                        disabled={isLoading || !selectedDate || !guestName || !guestPhone}
                        className={cn(
                          "w-full bg-gradient-to-r from-amber-500 to-yellow-400",
                          "text-black font-bold py-4 rounded-xl",
                          "hover:shadow-lg hover:shadow-amber-500/30",
                          "disabled:opacity-50 disabled:cursor-not-allowed",
                          "transition-all flex items-center justify-center gap-2"
                        )}
                      >
                        {isLoading ? (
                          <>
                            <Loader2 className="w-5 h-5 animate-spin" />
                            Memproses...
                          </>
                        ) : (
                          <>
                            <Calendar className="w-5 h-5" />
                            Booking Sekarang
                          </>
                        )}
                      </button>

                      <p className="text-center text-zinc-500 text-xs">
                        Gratis biaya admin • Pembayaran di venue
                      </p>
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
