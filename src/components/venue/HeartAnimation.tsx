"use client";

import { motion } from "framer-motion";
import { Heart } from "lucide-react";

interface HeartAnimationProps {
  onComplete: () => void;
}

export default function HeartAnimation({ onComplete }: HeartAnimationProps) {
  // Generate random particles
  const particles = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    x: (Math.random() - 0.5) * 200,
    y: -Math.random() * 200 - 50,
    scale: Math.random() * 0.5 + 0.5,
    rotation: Math.random() * 360,
    delay: Math.random() * 0.3,
    color: Math.random() > 0.5 ? "#EF4444" : "#D4AF37", // Red or Gold
  }));

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {particles.map((particle) => (
        <motion.div
          key={particle.id}
          initial={{
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            rotate: 0,
          }}
          animate={{
            opacity: 0,
            x: particle.x,
            y: particle.y,
            scale: particle.scale,
            rotate: particle.rotation,
          }}
          transition={{
            duration: 1,
            delay: particle.delay,
            ease: "easeOut",
          }}
          onAnimationComplete={() => {
            if (particle.id === particles.length - 1) {
              onComplete();
            }
          }}
          className="absolute top-1/2 left-1/2"
        >
          <Heart
            className="h-6 w-6"
            fill={particle.color}
            color={particle.color}
          />
        </motion.div>
      ))}

      {/* Main heart burst */}
      <motion.div
        initial={{ scale: 0, opacity: 1 }}
        animate={{ scale: 2, opacity: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      >
        <Heart className="h-12 w-12 fill-red-500 text-red-500" />
      </motion.div>
    </div>
  );
}
