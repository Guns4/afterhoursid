"use client";

import { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, X, Calendar, Star, Tag, MessageCircle, AlertCircle } from "lucide-react";

// Notification types mapping to icons and colors
const NOTIFICATION_CONFIG = {
  BOOKING_CONFIRMED: {
    icon: Calendar,
    color: "text-green-400",
    bgColor: "bg-green-500/20",
    borderColor: "border-green-500/30",
  },
  BOOKING_SETTLED: {
    icon: Calendar,
    color: "text-emerald-400",
    bgColor: "bg-emerald-500/20",
    borderColor: "border-emerald-500/30",
  },
  REVIEW_APPROVED: {
    icon: Star,
    color: "text-yellow-400",
    bgColor: "bg-yellow-500/20",
    borderColor: "border-yellow-500/30",
  },
  NEW_PROMO: {
    icon: Tag,
    color: "text-pink-400",
    bgColor: "bg-pink-500/20",
    borderColor: "border-pink-500/30",
  },
  REPLY_TO_REVIEW: {
    icon: MessageCircle,
    color: "text-blue-400",
    bgColor: "bg-blue-500/20",
    borderColor: "border-blue-500/30",
  },
  SYSTEM: {
    icon: AlertCircle,
    color: "text-purple-400",
    bgColor: "bg-purple-500/20",
    borderColor: "border-purple-500/30",
  },
};

export interface NotificationData {
  id: string;
  type: keyof typeof NOTIFICATION_CONFIG;
  title: string;
  message: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

interface NotificationToastProps {
  notification: NotificationData;
  onDismiss: (id: string) => void;
  onClick?: (notification: NotificationData) => void;
}

export function NotificationToast({
  notification,
  onDismiss,
  onClick,
}: NotificationToastProps) {
  const config = NOTIFICATION_CONFIG[notification.type] || NOTIFICATION_CONFIG.SYSTEM;
  const Icon = config.icon;

  // Auto-dismiss after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(notification.id);
    }, 5000);
    return () => clearTimeout(timer);
  }, [notification.id, onDismiss]);

  const handleDismiss = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      onDismiss(notification.id);
    },
    [notification.id, onDismiss]
  );

  const handleClick = useCallback(() => {
    onClick?.(notification);
  }, [notification, onClick]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 100, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
      className={`
        relative flex items-start gap-3 p-4 rounded-xl 
        backdrop-blur-xl border ${config.borderColor} ${config.bgColor}
        shadow-2xl shadow-black/50 cursor-pointer
        max-w-sm w-full
        group
      `}
      onClick={handleClick}
    >
      {/* Glow effect */}
      <div
        className={`
          absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100
          transition-opacity duration-300 blur-xl
          ${config.bgColor}
        `}
      />

      {/* Icon */}
      <div
        className={`
          relative flex-shrink-0 p-2 rounded-lg 
          ${config.bgColor} ${config.color}
        `}
      >
        <Icon className="w-5 h-5" />
      </div>

      {/* Content */}
      <div className="relative flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-white truncate">
          {notification.title}
        </h4>
        <p className="text-xs text-gray-300 mt-0.5 line-clamp-2">
          {notification.message}
        </p>
        <span className="text-[10px] text-gray-500 mt-1 block">
          {new Date(notification.createdAt).toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>

      {/* Dismiss button */}
      <button
        onClick={handleDismiss}
        className="relative p-1 rounded-lg hover:bg-white/10 transition-colors"
      >
        <X className="w-4 h-4 text-gray-400" />
      </button>

      {/* Unread indicator */}
      {!notification.isRead && (
        <div className="absolute top-2 right-10 w-2 h-2 rounded-full bg-amber-400 shadow-lg shadow-amber-400/50" />
      )}
    </motion.div>
  );
}

// Container for multiple toasts
interface NotificationToastContainerProps {
  notifications: NotificationData[];
  onDismiss: (id: string) => void;
  onClick?: (notification: NotificationData) => void;
}

export function NotificationToastContainer({
  notifications,
  onDismiss,
  onClick,
}: NotificationToastContainerProps) {
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      <AnimatePresence mode="popLayout">
        {notifications.slice(0, 3).map((notification) => (
          <NotificationToast
            key={notification.id}
            notification={notification}
            onDismiss={onDismiss}
            onClick={onClick}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

// Custom hook for managing notification toasts
export function useNotificationToast() {
  const [toasts, setToasts] = useState<NotificationData[]>([]);

  const addToast = useCallback((notification: NotificationData) => {
    setToasts((prev) => [notification, ...prev].slice(0, 3));
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setToasts([]);
  }, []);

  return {
    toasts,
    addToast,
    removeToast,
    clearAll,
    ToastContainer: () => (
      <NotificationToastContainer
        notifications={toasts}
        onDismiss={removeToast}
      />
    ),
  };
}
