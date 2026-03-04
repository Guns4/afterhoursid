"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { Crown, Sparkles, Lock, Zap } from "lucide-react";
import { useSession } from "next-auth/react";

type UserStatus = "FREE" | "SILVER" | "GOLD" | "PLATINUM";

// Hook untuk deteksi kemiringan HP (Gyroscope)
const useDeviceOrientation = (enabled: boolean) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const requestPermission = useCallback(async () => {
    if (typeof window === "undefined") return false;
    
    // iOS 13+ requires permission
    if (typeof (DeviceOrientationEvent as any).requestPermission === "function") {
      try {
        const permission = await (DeviceOrientationEvent as any).requestPermission();
        return permission === "granted";
      } catch (error) {
        console.error("Gyroscope permission error:", error);
        return false;
      }
    }
    return true; // Android and older iOS don't need permission
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null) {
        x.set(e.gamma / 45);
        y.set(e.beta / 90);
      }
    };

    if (typeof window !== "undefined" && "DeviceOrientationEvent" in window) {
      window.addEventListener("deviceorientation", handleOrientation);
    }

    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("deviceorientation", handleOrientation);
      }
    };
  }, [enabled, x, y]);

  return { x, y, requestPermission };
};

// Hook untuk follow pointer (Desktop mouse)
const useFollowPointer = (enabled: boolean) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  useEffect(() => {
    if (!enabled) return;

    const handlePointerMove = (e: MouseEvent) => {
      const { clientX, clientY } = e;
      x.set((clientX / window.innerWidth) * 2 - 1);
      y.set((clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener("mousemove", handlePointerMove);
    return () => window.removeEventListener("mousemove", handlePointerMove);
  }, [enabled, x, y]);

  return { x, y };
};

interface VipMemberCardProps {
  memberId?: string;
  memberName?: string;
  tier?: UserStatus;
  expiryDate?: string;
  onUpgrade?: () => void;
}

export function VipMemberCard({
  memberId = "VIP-2024-78945",
  memberName = "Guest User",
  tier = "FREE",
  expiryDate = "2025-12-31",
  onUpgrade,
}: VipMemberCardProps) {
  const { data: session } = useSession();
  const cardRef = useRef<HTMLDivElement>(null);
  const [gyroEnabled, setGyroEnabled] = useState(false);
  
  // Get user name from session if available
  const displayName = session?.user?.name || memberName;
  const displayMemberId = memberId;
  
  const isPlatinum = tier === "PLATINUM";

  // Desktop: Use mouse position (only for platinum)
  const { x: mouseX, y: mouseY } = useFollowPointer(isPlatinum && !gyroEnabled);
  
  // Mobile: Use gyroscope (only for platinum)
  const { x: orientX, y: orientY, requestPermission } = useDeviceOrientation(isPlatinum && gyroEnabled);

  // Request gyroscope permission on first interaction (iOS)
  const handleFirstInteraction = useCallback(async () => {
    if (isPlatinum && !gyroEnabled) {
      const granted = await requestPermission();
      if (granted) {
        setGyroEnabled(true);
      }
    }
  }, [isPlatinum, gyroEnabled, requestPermission]);

  // Always create the motion values and transforms, but only use platinum values when active
  const zeroX = useMotionValue(0);
  const zeroY = useMotionValue(0);
  
  // Use platinum-specific transforms or zero transforms based on tier
  const activeX = isPlatinum ? (gyroEnabled ? orientX : mouseX) : zeroX;
  const activeY = isPlatinum ? (gyroEnabled ? orientY : mouseY) : zeroY;

  // Apply spring physics for smooth movement
  const rotateX = useSpring(
    useTransform(activeY, [-1, 1], [15, -15]),
    { stiffness: 300, damping: 30 }
  );

  const rotateY = useSpring(
    useTransform(activeX, [-1, 1], [-15, 15]),
    { stiffness: 300, damping: 30 }
  );

  // QR Code data
  const qrData = `https://afternightid.com/vip/verify/${displayMemberId}`;

  // Generate floating particles
  const particles = Array.from({ length: 8 }, (_, i) => ({
    id: i,
    left: `${10 + i * 10}%`,
    delay: `${i * 1.5}s`,
    duration: `${12 + i * 2}s`,
  }));

  return (
    <div className="flex flex-col items-center justify-center min-h-[500px] p-8">
      {/* Card Container */}
      <motion.div
        ref={cardRef}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ 
          opacity: 1, 
          scale: 1, 
          y: 0,
          filter: isPlatinum ? "none" : "grayscale(1) brightness(0.5)",
        }}
        transition={{ duration: 0.6, type: "spring", stiffness: 100 }}
        onMouseMove={handleFirstInteraction}
        onTouchStart={handleFirstInteraction}
        className={`relative w-full max-w-[380px] aspect-[1.586/1] rounded-2xl vip-glass-card glass-shine-vertical ${isPlatinum ? "neon-gold-pulse card-glow-active" : ""}`}
      >
        {/* Floating Gold Particles (Platinum Only) */}
        {isPlatinum && particles.map((particle) => (
          <div
            key={particle.id}
            className="particle-gold"
            style={{
              left: particle.left,
              animationDelay: particle.delay,
              animationDuration: particle.duration,
            }}
          />
        ))}

        {/* Lock Overlay (Non-Platinum) */}
        {!isPlatinum && (
          <div className="lock-overlay rounded-2xl">
            <motion.div 
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.3, type: "spring" }}
              className="flex flex-col items-center gap-4"
            >
              <div className="w-16 h-16 rounded-full bg-black/50 flex items-center justify-center border border-[#D4AF37]/30">
                <Lock className="w-8 h-8 text-[#D4AF37]" />
              </div>
              <p className="text-white/80 text-sm font-medium">Premium Access Required</p>
            </motion.div>
          </div>
        )}

        {/* Card Content */}
        <div 
          className="relative w-full h-full p-6 flex flex-col justify-between"
          style={{ transform: "translateZ(30px)" }}
        >
          {/* Top Section */}
          <div className="flex justify-between items-start">
            {/* Logo - AfterNightID Gold */}
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#D4AF37] to-[#B8960C] flex items-center justify-center">
                <Crown className="w-5 h-5 text-black" />
              </div>
              <div>
                <h3 className={`text-lg font-bold tracking-wider font-heading`} style={{ fontFamily: "Syncopate, sans-serif" }}>
                  <span className={isPlatinum ? "text-[#D4AF37]" : "text-gray-400"}>AfterNight</span>
                </h3>
                <p className="text-[10px] text-gray-500 tracking-[0.2em] uppercase">
                  ID
                </p>
              </div>
            </div>

            {/* PLATINUM Badge with Holographic Shimmer */}
            <div className="relative">
              <motion.div 
                className={`holographic-shimmer px-4 py-1.5 rounded-full flex items-center gap-1 ${!isPlatinum ? "grayscale opacity-50" : ""}`}
                style={{ transform: "translateZ(10px)" }}
                animate={isPlatinum ? { scale: [1, 1.05, 1] } : {}}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Sparkles className="w-3 h-3 text-black/70" />
                <span className="text-xs font-black tracking-[0.15em] text-black">
                  {tier}
                </span>
              </motion.div>
              
              {/* Holographic text for PLATINUM */}
              {isPlatinum && (
                <motion.div 
                  className="absolute -bottom-8 left-0 right-0 text-center holographic-text text-[10px] font-bold tracking-widest"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  ✦ EXCLUSIVE ✦
                </motion.div>
              )}
            </div>
          </div>

          {/* Middle Section - Decorative */}
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 ${isPlatinum ? "opacity-20" : "opacity-5"}`}>
            <Crown className={`w-32 h-32 ${isPlatinum ? "text-[#D4AF37]" : "text-gray-500"}`} />
          </div>

          {/* Bottom Section */}
          <div className="flex justify-between items-end">
            {/* User Info */}
            <div className="flex flex-col gap-1">
              <p className="text-[10px] text-gray-500 uppercase tracking-wider">
                Member Name
              </p>
              <h4 className="text-lg font-semibold text-white tracking-wide font-sans">
                {displayName}
              </h4>
              <p className="text-[10px] text-gray-500 mt-2">
                Member ID
              </p>
              <p className={`text-sm font-mono tracking-wider ${isPlatinum ? "text-[#D4AF37]" : "text-gray-500"}`}>
                {displayMemberId}
              </p>
              <p className="text-[9px] text-gray-600 mt-1">
                Valid until {expiryDate}
              </p>
            </div>

            {/* QR Code - Only for Platinum */}
            {isPlatinum ? (
              <div className="relative group cursor-pointer">
                <div 
                  className="w-20 h-20 rounded-lg bg-white p-1"
                  style={{ transform: "translateZ(20px)" }}
                >
                  <QRCodeSVG
                    value={qrData}
                    size={72}
                    level="M"
                    fgColor="#000000"
                    bgColor="#ffffff"
                    includeMargin={false}
                  />
                </div>
                
                {/* Gold ring on hover */}
                <div className="absolute inset-0 rounded-lg border-2 border-[#D4AF37] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Tooltip */}
                <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 px-2 py-1 bg-black/80 rounded text-[10px] text-white whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  Tap to enlarge
                </div>
              </div>
            ) : (
              /* Locked QR Placeholder */
              <div className="w-20 h-20 rounded-lg bg-black/30 flex items-center justify-center border border-gray-700">
                <Lock className="w-6 h-6 text-gray-600" />
              </div>
            )}
          </div>

          {/* Decorative corner accents */}
          <div className={`absolute top-4 left-4 w-8 h-8 border-l-2 border-t-2 rounded-tl-lg ${isPlatinum ? "border-[#D4AF37]/30" : "border-gray-700"}`} />
          <div className={`absolute top-4 right-4 w-8 h-8 border-r-2 border-t-2 rounded-tr-lg ${isPlatinum ? "border-[#D4AF37]/30" : "border-gray-700"}`} />
          <div className={`absolute bottom-4 left-4 w-8 h-8 border-l-2 border-b-2 rounded-bl-lg ${isPlatinum ? "border-[#D4AF37]/30" : "border-gray-700"}`} />
          <div className={`absolute bottom-4 right-4 w-8 h-8 border-r-2 border-b-2 rounded-br-lg ${isPlatinum ? "border-[#D4AF37]/30" : "border-gray-700"}`} />
        </div>

        {/* Parallax background layer */}
        <div 
          className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none"
          style={{ transform: "translateZ(-10px)" }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#D4AF37]/5 via-transparent to-[#9D00FF]/5" />
        </div>
      </motion.div>

      {/* Upgrade Button (Non-Platinum) */}
      {!isPlatinum && (
        <motion.div 
          className="mt-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <button
            onClick={onUpgrade}
            className="btn-upgrade-glow px-8 py-3 rounded-full flex items-center gap-2 text-black font-bold text-sm tracking-wider hover:scale-105 transition-transform"
          >
            <Zap className="w-4 h-4" />
            Upgrade to Platinum
          </button>
          <p className="text-center text-[10px] text-gray-500 mt-3">
            Unlock exclusive VIP benefits and 3D features
          </p>
        </motion.div>
      )}
    </div>
  );
}
