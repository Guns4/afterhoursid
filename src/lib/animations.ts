/**
 * Framer Motion Animations for AfterNightID
 * Neon Cyberpunk Luxury Theme
 */

import { Variants } from 'framer-motion';

// Staggered animation for venue lists
export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.1,
    },
  },
};

// Fade up animation for individual items
export const fadeUp: Variants = {
  hidden: { 
    opacity: 0, 
    y: 20 
  },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 20,
    },
  },
};

// Scale animation for cards
export const scaleIn: Variants = {
  hidden: { 
    opacity: 0, 
    scale: 0.95 
  },
  visible: { 
    opacity: 1, 
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 200,
      damping: 25,
    },
  },
};

// Neon glow pulse for LIVE indicator
export const livePulse: Variants = {
  initial: {
    boxShadow: '0 0 0 0 rgba(239, 68, 68, 0.7)',
  },
  animate: {
    boxShadow: [
      '0 0 0 0 rgba(239, 68, 68, 0.7)',
      '0 0 0 8px rgba(239, 68, 68, 0)',
      '0 0 0 0 rgba(239, 68, 68, 0)',
    ],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Gold glow pulse
export const goldPulse: Variants = {
  initial: {
    boxShadow: '0 0 5px rgba(212, 175, 55, 0.3)',
  },
  animate: {
    boxShadow: [
      '0 0 5px rgba(212, 175, 55, 0.3)',
      '0 0 20px rgba(212, 175, 55, 0.6)',
      '0 0 5px rgba(212, 175, 55, 0.3)',
    ],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Floating animation for cards
export const float: Variants = {
  initial: { y: 0 },
  animate: {
    y: [-5, 5, -5],
    transition: {
      duration: 6,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

// Slide in from right
export const slideInRight: Variants = {
  hidden: { 
    opacity: 0, 
    x: 50 
  },
  visible: { 
    opacity: 1, 
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 20,
    },
  },
};

// Slide in from bottom
export const slideInUp: Variants = {
  hidden: { 
    opacity: 0, 
    y: 30 
  },
  visible: { 
    opacity: 1, 
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 100,
      damping: 20,
    },
  },
};

// Card hover animation
export const cardHover = {
  rest: { 
    scale: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    boxShadow: '0 4px 20px rgba(0, 0, 0, 0.3)',
  },
  hover: { 
    scale: 1.02,
    borderColor: 'rgba(212, 175, 55, 0.3)',
    boxShadow: '0 8px 30px rgba(212, 175, 55, 0.15)',
    transition: {
      duration: 0.3,
      ease: 'easeOut',
    },
  },
};

// Button press animation
export const buttonPress = {
  rest: { 
    scale: 1,
    boxShadow: '0 0 10px rgba(212, 175, 55, 0.4)',
  },
  hover: { 
    scale: 1.02,
    boxShadow: '0 0 20px rgba(212, 175, 55, 0.6)',
    transition: {
      duration: 0.2,
    },
  },
  tap: { 
    scale: 0.98,
    boxShadow: '0 0 5px rgba(212, 175, 55, 0.3)',
  },
};

// Shimmer effect for loading
export const shimmer: Variants = {
  initial: { backgroundPosition: '200% 0' },
  animate: {
    backgroundPosition: ['200% 0', '-200% 0'],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};

// Page transition
export const pageTransition: Variants = {
  initial: { opacity: 0 },
  animate: { 
    opacity: 1,
    transition: {
      duration: 0.3,
    },
  },
  exit: { 
    opacity: 0,
    transition: {
      duration: 0.2,
    },
  },
};

// Default list animation variants
export const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
    },
  },
};
