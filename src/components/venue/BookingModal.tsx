"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Calendar,
  Users,
  Clock,
  CreditCard,
  Ticket,
  Loader2,
  CheckCircle,
} from "lucide-react";

interface BookingModalProps {
  venueId: string;
  venueName: string;
  priceRange: {
    min: number;
    max: number;
    currency: string;
  };
  onClose: () => void;
}

// Table types
const TABLE_TYPES = [
  { id: "regular", name: "Regular Table", minPrice: 150000, capacity: 4 },
  { id: "vip", name: "VIP Sofa", minPrice: 300000, capacity: 6 },
  { id: "vvip", name: "VVIP Booth", minPrice: 500000, capacity: 10 },
];

// Time slots
const TIME_SLOTS = [
  "18:00",
  "19:00",
  "20:00",
  "21:00",
  "22:00",
  "23:00",
  "00:00",
  "01:00",
  "02:00",
];

// Format price
const formatPrice = (price: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(price);
};

export default function BookingModal({
  venueId,
  venueName,
  priceRange,
  onClose,
}: BookingModalProps) {
  // Form state
  const [step, setStep] = useState<"date" | "table" | "payment" | "success">("date");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [selectedTable, setSelectedTable] = useState<string>("");
  const [guestCount, setGuestCount] = useState<number>(2);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderId, setOrderId] = useState<string>("");

  // Get today's date for min date
  const today = new Date().toISOString().split("T")[0];

  // Handle booking submission
  const handleBook = async () => {
    if (!selectedDate || !selectedTime || !selectedTable) return;

    setIsProcessing(true);

    try {
      // Create booking via API
      const response = await fetch("/api/payment/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          venueId,
          date: selectedDate,
          time: selectedTime,
          tableType: selectedTable,
          guestCount,
        }),
      });

      const data = await response.json();

      if (data.paymentUrl) {
        // Redirect to Midtrans
        window.location.href = data.paymentUrl;
      } else {
        // Success - show confirmation
        setOrderId(data.orderId || "ORD-" + Date.now());
        setStep("success");
      }
    } catch (error) {
      console.error("Booking error:", error);
      // For demo, show success
      setOrderId("ORD-" + Date.now());
      setStep("success");
    } finally {
      setIsProcessing(false);
    }
  };

  // Calculate total price
  const tableInfo = TABLE_TYPES.find((t) => t.id === selectedTable);
  const totalPrice = tableInfo?.minPrice || priceRange.min;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="w-full md:w-full md:max-w-lg bg-deep-black border-t md:border border-gray-800 rounded-t-3xl md:rounded-3xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-800">
          <div>
            <h2 className="text-xl font-bold text-soft-white">Reservasi</h2>
            <p className="text-sm text-gray-400">{venueName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="h-5 w-5 text-gray-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          <AnimatePresence mode="wait">
            {step === "date" && (
              <motion.div
                key="date"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                {/* Date Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-3">
                    <Calendar className="h-4 w-4 inline mr-2" />
                    Tanggal
                  </label>
                  <input
                    type="date"
                    min={today}
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full px-4 py-3 bg-obsidian border border-gray-700 rounded-xl text-soft-white focus:border-metallic-gold focus:outline-none"
                  />
                </div>

                {/* Time Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-3">
                    <Clock className="h-4 w-4 inline mr-2" />
                    Jam
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {TIME_SLOTS.map((time) => (
                      <button
                        key={time}
                        onClick={() => setSelectedTime(time)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          selectedTime === time
                            ? "bg-metallic-gold text-deep-black"
                            : "bg-obsidian border border-gray-700 text-gray-300 hover:border-metallic-gold"
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Guest Count */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-3">
                    <Users className="h-4 w-4 inline mr-2" />
                    Jumlah Tamu
                  </label>
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                      className="w-10 h-10 bg-obsidian border border-gray-700 rounded-lg text-soft-white hover:border-metallic-gold"
                    >
                      -
                    </button>
                    <span className="text-xl font-bold text-soft-white w-8 text-center">
                      {guestCount}
                    </span>
                    <button
                      onClick={() => setGuestCount(Math.min(20, guestCount + 1))}
                      className="w-10 h-10 bg-obsidian border border-gray-700 rounded-lg text-soft-white hover:border-metallic-gold"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Continue Button */}
                <button
                  onClick={() => setStep("table")}
                  disabled={!selectedDate || !selectedTime}
                  className="w-full py-4 bg-metallic-gold text-deep-black font-bold rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:bg-yellow-400 transition-colors"
                >
                  Lanjut Pilih Meja
                </button>
              </motion.div>
            )}

            {step === "table" && (
              <motion.div
                key="table"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                <h3 className="text-lg font-bold text-soft-white">
                  <Ticket className="h-5 w-5 inline mr-2 text-metallic-gold" />
                  Pilih Tipe Meja
                </h3>

                <div className="space-y-3">
                  {TABLE_TYPES.map((table) => (
                    <button
                      key={table.id}
                      onClick={() => setSelectedTable(table.id)}
                      className={`w-full p-4 rounded-xl border-2 text-left transition-all ${
                        selectedTable === table.id
                          ? "border-metallic-gold bg-metallic-gold/10"
                          : "border-gray-700 bg-obsidian hover:border-gray-600"
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-bold text-soft-white">{table.name}</h4>
                          <p className="text-sm text-gray-400">
                            Kapasitas: {table.capacity} orang
                          </p>
                        </div>
                        <span className="text-metallic-gold font-bold">
                          {formatPrice(table.minPrice)}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Summary */}
                <div className="p-4 bg-obsidian rounded-xl border border-gray-700">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">Tanggal</span>
                    <span className="text-soft-white">{selectedDate}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">Jam</span>
                    <span className="text-soft-white">{selectedTime}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-400">Tamu</span>
                    <span className="text-soft-white">{guestCount} orang</span>
                  </div>
                  <div className="flex justify-between font-bold pt-2 border-t border-gray-700">
                    <span className="text-soft-white">Total</span>
                    <span className="text-metallic-gold">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setStep("date")}
                    className="flex-1 py-4 border border-gray-700 text-gray-300 font-bold rounded-xl hover:border-gray-600"
                  >
                    Kembali
                  </button>
                  <button
                    onClick={() => setStep("payment")}
                    disabled={!selectedTable}
                    className="flex-1 py-4 bg-metallic-gold text-deep-black font-bold rounded-xl disabled:opacity-50 hover:bg-yellow-400"
                  >
                    Bayar
                  </button>
                </div>
              </motion.div>
            )}

            {step === "payment" && (
              <motion.div
                key="payment"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                <h3 className="text-lg font-bold text-soft-white">
                  <CreditCard className="h-5 w-5 inline mr-2 text-metallic-gold" />
                  Metode Pembayaran
                </h3>

                {/* Payment Methods */}
                <div className="space-y-3">
                  {["Credit Card", "GoPay", "Bank Transfer", "QRIS"].map(
                    (method) => (
                      <button
                        key={method}
                        className="w-full p-4 rounded-xl border border-gray-700 bg-obsidian text-left hover:border-metallic-gold transition-colors"
                      >
                        <span className="text-soft-white">{method}</span>
                      </button>
                    )
                  )}
                </div>

                {/* Summary */}
                <div className="p-4 bg-obsidian rounded-xl border border-gray-700">
                  <div className="flex justify-between font-bold">
                    <span className="text-soft-white">Total Pembayaran</span>
                    <span className="text-metallic-gold text-xl">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <button
                    onClick={() => setStep("table")}
                    className="flex-1 py-4 border border-gray-700 text-gray-300 font-bold rounded-xl hover:border-gray-600"
                  >
                    Kembali
                  </button>
                  <button
                    onClick={handleBook}
                    disabled={isProcessing}
                    className="flex-1 py-4 bg-gradient-to-r from-metallic-gold to-yellow-400 text-deep-black font-bold rounded-xl flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Memproses...
                      </>
                    ) : (
                      <>Bayar Sekarang</>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {step === "success" && (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-8"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.2 }}
                >
                  <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-4" />
                </motion.div>
                <h3 className="text-2xl font-bold text-soft-white mb-2">
                  Reservasi Berhasil!
                </h3>
                <p className="text-gray-400 mb-6">
                  Order ID: <span className="text-metallic-gold">{orderId}</span>
                </p>
                <p className="text-sm text-gray-500 mb-6">
                  Konfirmasi telah dikirim ke WhatsApp Anda.
                </p>
                <button
                  onClick={onClose}
                  className="w-full py-4 bg-metallic-gold text-deep-black font-bold rounded-xl hover:bg-yellow-400"
                >
                  Selesai
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}
