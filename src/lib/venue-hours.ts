/**
 * Venue Hours & Open Now Filter
 * Real-time filtering based on venue operating hours (WIB)
 */

import { format, parse, isWithinInterval, addDays } from "date-fns";
import { id } from "date-fns/locale/id";

// Timezone configuration
const TIMEZONE = "Asia/Jakarta";

/**
 * Get current time in Jakarta (WIB)
 */
export function getJakartaTime(): Date {
  return new Date(new Date().toLocaleString("en-US", { timeZone: TIMEZONE }));
}

/**
 * Format time for display
 */
export function formatTime(date: Date): string {
  return format(date, "HH:mm", { locale: id });
}

/**
 * Check if venue is currently open
 */
export function isVenueOpen(
  openTime: string, // "21:00"
  closeTime: string, // "03:00" (next day)
  specialHours?: {
    open?: string;
    close?: string;
    date: string; // "2024-12-25"
  }[]
): {
  isOpen: boolean;
  status: "open" | "closed" | "closing-soon";
  nextOpen?: Date;
  nextClose?: Date;
  reason?: string;
} {
  const now = getJakartaTime();
  const currentTime = format(now, "HH:mm");
  const today = format(now, "yyyy-MM-dd");

  // Check for special hours today
  const specialToday = specialHours?.find((h) => h.date === today);
  const dayOpenTime = specialToday?.open ?? openTime;
  const dayCloseTime = specialToday?.close ?? closeTime;

  // Parse times (ensure we have valid strings)
  const open = parseInt(String(dayOpenTime).split(":")[0], 10);
  const close = parseInt(String(dayCloseTime).split(":")[0], 10);
  const current = parseInt(currentTime.split(":")[0], 10);

  // Handle venues that close after midnight
  if (close < open) {
    // Crosses midnight (e.g., 21:00 - 03:00)
    if (current >= open || current < close) {
      // Check if closing soon (within 30 minutes)
      const closingSoon = current >= open && current >= close - 1;
      return {
        isOpen: true,
        status: closingSoon ? "closing-soon" : "open",
      };
    }
  } else {
    // Same day (e.g., 09:00 - 17:00)
    if (current >= open && current < close) {
      const closingSoon = current >= close - 1;
      return {
        isOpen: true,
        status: closingSoon ? "closing-soon" : "open",
      };
    }
  }

  // Venue is closed
  // Calculate next opening time
  let nextOpenDate: Date;
  
  if (current < open) {
    // Opens later today
    const [hours, minutes] = String(dayOpenTime).split(":");
    nextOpenDate = new Date(now);
    nextOpenDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
  } else {
    // Opens tomorrow
    const [hours, minutes] = String(dayCloseTime).split(":");
    nextOpenDate = addDays(now, 1);
    nextOpenDate.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);
  }

  return {
    isOpen: false,
    status: "closed",
    nextOpen: nextOpenDate,
    reason: `Buka kembali ${format(nextOpenDate, "EEEE, HH:mm", { locale: id })}`,
  };
}

/**
 * Check if venue is open on a specific date
 */
export function isVenueOpenOnDate(
  date: Date,
  openTime: string,
  closeTime: string,
  closedDays?: number[], // 0 = Sunday, 1 = Monday, etc.
  specialHours?: {
    open?: string;
    close?: string;
    date: string;
  }[]
): boolean {
  const dayOfWeek = date.getDay();
  
  // Check if closed on this day
  if (closedDays?.includes(dayOfWeek)) {
    return false;
  }

  // Check for special hours
  const dateStr = format(date, "yyyy-MM-dd");
  const special = specialHours?.find((h) => h.date === dateStr);
  
  if (special?.open === "closed") {
    return false; // Special closed day
  }

  return true;
}

/**
 * Get venue status message
 */
export function getVenueStatusMessage(
  isOpen: boolean,
  status: "open" | "closed" | "closing-soon",
  nextOpen?: Date,
  reason?: string
): string {
  switch (status) {
    case "open":
      return "Buka Sekarang";
    case "closing-soon":
      return "Akan Tutup";
    case "closed":
      return reason || "Tutup";
    default:
      return "Tidak Diketahui";
  }
}

/**
 * Get status color class
 */
export function getStatusColor(isOpen: boolean, status: string): string {
  if (!isOpen) return "text-zinc-400";
  
  switch (status) {
    case "open":
      return "text-emerald-400";
    case "closing-soon":
      return "text-orange-400";
    default:
      return "text-zinc-400";
  }
}

/**
 * Format operating hours for display
 */
export function formatOperatingHours(
  openTime: string,
  closeTime: string,
  specialHours?: {
    open?: string;
    close?: string;
    date: string;
  }[]
): string {
  if (specialHours && specialHours.length > 0) {
    return "Lihat jam operasional";
  }
  
  // Handle midnight crossing
  const open = parseInt(openTime.split(":")[0], 10);
  const close = parseInt(closeTime.split(":")[0], 10);
  
  if (close < open) {
    return `${openTime} - ${closeTime} (Lewat Tengah Malam)`;
  }
  
  return `${openTime} - ${closeTime} WIB`;
}

/**
 * Filter venues that are currently open
 */
export function filterOpenNow<T extends { 
  openTime?: string; 
  closeTime?: string;
  closedDays?: number[];
  specialHours?: any[];
}>(venues: T[]): T[] {
  return venues.filter((venue) => {
    if (!venue.openTime || !venue.closeTime) return false;
    
    const result = isVenueOpen(
      venue.openTime,
      venue.closeTime,
      venue.specialHours
    );
    
    return result.isOpen;
  });
}

/**
 * Sort venues by open status (open first)
 */
export function sortByOpenStatus<T extends { 
  openTime?: string; 
  closeTime?: string;
  closedDays?: number[];
  specialHours?: any[];
}>(venues: T[]): T[] {
  return [...venues].sort((a, b) => {
    if (!a.openTime || !b.openTime || !a.closeTime || !b.closeTime) return 0;
    
    const aStatus = isVenueOpen(a.openTime, a.closeTime, a.specialHours);
    const bStatus = isVenueOpen(b.openTime, b.closeTime, b.specialHours);
    
    if (aStatus.isOpen && !bStatus.isOpen) return -1;
    if (!aStatus.isOpen && bStatus.isOpen) return 1;
    
    // If both open, sort by closing soon
    if (aStatus.status === "closing-soon" && bStatus.status !== "closing-soon") return 1;
    if (aStatus.status !== "closing-soon" && bStatus.status === "closing-soon") return -1;
    
    return 0;
  });
}
