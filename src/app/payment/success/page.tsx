'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Crown, ArrowRight, Sparkles } from 'lucide-react';

// Background particles component
const GoldParticles = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const particles: { x: number; y: number; size: number; speedX: number; speedY: number; opacity: number }[] = [];
    const particleCount = 50;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const createParticles = () => {
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 3 + 1,
          speedX: (Math.random() - 0.5) * 0.5,
          speedY: (Math.random() - 0.5) * 0.5,
          opacity: Math.random() * 0.5 + 0.1
        });
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(212, 175, 55, ${p.opacity})`;
        ctx.fill();
      });

      requestAnimationFrame(animate);
    };

    resize();
    createParticles();
    animate();

    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
    />
  );
};

// Plan badge component
const PlanBadge = ({ plan }: { plan: string }) => {
  const planConfig: Record<string, { bg: string; text: string; glow: string; icon: string }> = {
    SILVER: {
      bg: 'from-gray-300 to-gray-400',
      text: 'text-gray-800',
      glow: 'shadow-[0_0_30px_rgba(192,192,192,0.6)]',
      icon: '🌙'
    },
    GOLD: {
      bg: 'from-yellow-400 to-amber-500',
      text: 'text-amber-900',
      glow: 'shadow-[0_0_30px_rgba(212,175,55,0.6)]',
      icon: '✨'
    },
    PLATINUM: {
      bg: 'from-indigo-400 to-purple-500',
      text: 'text-white',
      glow: 'shadow-[0_0_30px_rgba(147,112,219,0.6)]',
      icon: '💎'
    }
  };

  const config = planConfig[plan] || planConfig.SILVER;

  return (
    <motion.div
      initial={{ scale: 0 }}
      animate={{ scale: 1 }}
      transition={{ delay: 0.8, type: 'spring', stiffness: 200 }}
      className={`inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r ${config.bg} ${config.glow} ${config.text} font-bold text-lg`}
    >
      <span className="text-2xl">{config.icon}</span>
      <span>{plan} PLAN</span>
    </motion.div>
  );
};

// Actual content component
function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const confettiFired = useRef(false);
  
  const [orderData, setOrderData] = useState<{
    orderId: string;
    planName: string;
    amount: string;
    date: string;
    validUntil: string;
    userName: string;
  } | null>(null);
  const [countdown, setCountdown] = useState(7);

  // Compute dashboard link based on plan - use default before orderData is available
  const getDashboardLink = (planName?: string) => {
    if (planName === 'OWNER') return '/dashboard/owner';
    if (planName === 'MARKETING') return '/dashboard/marketing';
    return '/dashboard/guest';
  };

  const dashboardLink = getDashboardLink(orderData?.planName);

  useEffect(() => {
    const orderId = searchParams.get('order_id');
    const plan = searchParams.get('plan') || 'SILVER';
    const name = searchParams.get('name') || 'Member';
    
    if (orderId) {
      const now = new Date();
      const validUntil = new Date();
      validUntil.setMonth(validUntil.getMonth() + 1);

      setOrderData({
        orderId,
        planName: plan,
        amount: searchParams.get('amount') || 'Rp 0',
        date: now.toLocaleDateString('id-ID', { 
          day: 'numeric', 
          month: 'long', 
          year: 'numeric' 
        }),
        validUntil: validUntil.toLocaleDateString('id-ID', { 
          day: 'numeric', 
          month: 'long', 
          year: 'numeric' 
        }),
        userName: decodeURIComponent(name)
      });

      // Fire confetti only once on mount
      if (!confettiFired.current) {
        confettiFired.current = true;
        
        // Gold confetti function
        const fireGoldConfetti = () => {
          const duration = 3 * 1000;
          const end = Date.now() + duration;

          const frame = () => {
            confetti({
              particleCount: 2,
              angle: 60,
              spread: 55,
              origin: { x: 0 },
              colors: ['#D4AF37', '#AA8928', '#FFD700']
            });
            confetti({
              particleCount: 2,
              angle: 120,
              spread: 55,
              origin: { x: 1 },
              colors: ['#D4AF37', '#AA8928', '#FFD700']
            });

            if (Date.now() < end) {
              requestAnimationFrame(frame);
            }
          };
          frame();
        };
        
        setTimeout(() => fireGoldConfetti(), 500);
      }
    }
  }, [searchParams]);

  // Countdown timer for auto-redirect
  useEffect(() => {
    if (!orderData) return;
    
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          window.location.href = getDashboardLink(orderData.planName);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [orderData]);

  if (!orderData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h1 className="text-2xl font-bold text-white">Akses Tidak Valid</h1>
          <p className="text-gray-400 mt-2">Silakan lakukan pembayaran terlebih dahulu</p>
          <Link 
            href="/pricing"
            className="inline-block mt-6 px-6 py-3 bg-amber-500 text-black font-semibold rounded-full hover:bg-amber-400 transition"
          >
            Lihat Paket
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 overflow-hidden relative">
      <GoldParticles />
      
      {/* Ambient glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/20 rounded-full blur-[128px] animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-[128px] animate-pulse" style={{ animationDelay: '1s' }} />

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-12">
        {/* Plan Badge */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <PlanBadge plan={orderData.planName} />
        </motion.div>

        {/* Hero Checkmark */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.3, type: 'spring', stiffness: 150, damping: 15 }}
          className="relative mb-8"
        >
          <div className="w-32 h-32 rounded-full bg-gradient-to-br from-amber-300 via-yellow-400 to-amber-600 flex items-center justify-center shadow-[0_0_60px_rgba(212,175,55,0.5)]">
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/30 to-transparent" />
            <Sparkles className="w-16 h-16 text-amber-900 absolute -top-2 -right-2" />
            <svg 
              className="w-16 h-16 text-amber-950" 
              fill="none" 
              viewBox="0 0 24 24" 
              stroke="currentColor"
              strokeWidth={3}
            >
              <motion.path
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: 0.6, duration: 0.5 }}
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </motion.div>

        {/* Heading */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-4xl md:text-5xl lg:text-6xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-amber-200 mb-4"
        >
          Selamat Bergabung di Elite Circle,
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-xl md:text-2xl text-center text-amber-100/80 mb-12"
        >
          {orderData.userName}!
        </motion.p>

        {/* Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-lg md:text-xl text-center text-gray-300 max-w-2xl mb-8"
        >
          Status Anda kini resmi ditingkatkan menjadi <span className="text-amber-400 font-semibold">{orderData.planName}</span>. 
          Malam Anda tidak akan pernah sama lagi.
        </motion.p>

        {/* Transaction Receipt - Glassmorphism Card */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.7 }}
          className="w-full max-w-md"
        >
          <div className="backdrop-blur-xl bg-white/10 border border-amber-500/30 rounded-2xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.3)]">
            <div className="flex items-center justify-center gap-2 mb-6">
              <Crown className="w-5 h-5 text-amber-400" />
              <span className="text-amber-400 font-semibold">Transaction Receipt</span>
              <Crown className="w-5 h-5 text-amber-400" />
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center py-2 border-b border-white/10">
                <span className="text-gray-400">ID Transaksi</span>
                <span className="text-white font-mono text-sm">{orderData.orderId}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/10">
                <span className="text-gray-400">Tanggal</span>
                <span className="text-white">{orderData.date}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/10">
                <span className="text-gray-400">Total Bayar</span>
                <span className="text-amber-400 font-bold text-lg">{orderData.amount}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-400">Masa Berlaku</span>
                <span className="text-white">{orderData.validUntil}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Primary CTA Button with Gold Gleam */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="mt-12"
        >
          <Link
            href={dashboardLink}
            className="group relative inline-flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-amber-400 via-yellow-500 to-amber-400 text-black font-bold text-lg rounded-full overflow-hidden shadow-[0_0_40px_rgba(212,175,55,0.4)] hover:shadow-[0_0_60px_rgba(212,175,55,0.6)] transition-all duration-300"
          >
            {/* Gold gleam effect overlay */}
            <span className="absolute inset-0 overflow-hidden rounded-full">
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-200/40 to-transparent animate-[shimmer_3s_infinite]" />
            </span>
            
            <span className="relative z-10 flex items-center gap-2">
              MASUK KE DASHBOARD ELITE
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </span>
          </Link>
        </motion.div>

        {/* Countdown Timer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.0 }}
          className="mt-6 text-gray-400 text-sm"
        >
          Mengalihkan ke dashboard dalam <span className="text-amber-400 font-bold">{countdown}</span> detik...
        </motion.p>

        {/* Decorative elements */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="mt-8 text-gray-500 text-sm text-center"
        >
          Ambil screenshot dan bagikan untuk menunjukkan status Elite Anda! 📸
        </motion.p>
      </div>
    </div>
  );
}

// Loading fallback
function PaymentSuccessLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin mx-auto" />
        <p className="mt-4 text-gray-400">Memuat...</p>
      </div>
    </div>
  );
}

// Main page with Suspense boundary
export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentSuccessLoading />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
