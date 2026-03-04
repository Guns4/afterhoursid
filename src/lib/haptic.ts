/**
 * Mobile Haptic Feedback Utilities
 * Provides subtle vibration feedback for mobile users
 */

// Check if device supports haptic feedback
const hasVibrationSupport = (): boolean => {
  return typeof navigator !== 'undefined' && 'vibrate' in navigator;
};

/**
 * Trigger a subtle haptic feedback
 * Use cases: button presses, success actions, errors
 */
export const haptic = {
  /**
   * Light tap - for UI interactions
   */
  light: () => {
    if (hasVibrationSupport()) {
      navigator.vibrate(10);
    }
  },

  /**
   * Medium tap - for important actions
   */
  medium: () => {
    if (hasVibrationSupport()) {
      navigator.vibrate(20);
    }
  },

  /**
   * Heavy tap - for critical actions
   */
  heavy: () => {
    if (hasVibrationSupport()) {
      navigator.vibrate(30);
    }
  },

  /**
   * Success pattern - double short vibration
   */
  success: () => {
    if (hasVibrationSupport()) {
      navigator.vibrate([10, 50, 10]);
    }
  },

  /**
   * Error pattern - long vibration
   */
  error: () => {
    if (hasVibrationSupport()) {
      navigator.vibrate(50);
    }
  },

  /**
   * Warning pattern - short-long-short
   */
  warning: () => {
    if (hasVibrationSupport()) {
      navigator.vibrate([10, 30, 20]);
    }
  },

  /**
   * Custom pattern
   */
  custom: (pattern: number | number[]) => {
    if (hasVibrationSupport()) {
      navigator.vibrate(pattern);
    }
  },
};

/**
 * Hook for using haptic feedback in React components
 */
export const useHaptic = () => {
  const trigger = (type: 'light' | 'medium' | 'heavy' | 'success' | 'error' | 'warning' = 'light') => {
    haptic[type]();
  };

  return { haptic, trigger };
};

/**
 * Check if device is mobile/touch device
 */
export const isMobileDevice = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    /Mobi|Android/i.test(navigator.userAgent)
  );
};
