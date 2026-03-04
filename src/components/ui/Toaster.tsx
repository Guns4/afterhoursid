'use client';

import { Toaster as Sonner, toast as sonnerToast } from 'sonner';

/**
 * Custom Toast Notifications with Midnight Gold Theme
 * 
 * Usage in components:
 * - import { toast } from '@/components/ui/Toaster'
 * - toast.success('Upload berhasil!')
 * - toast.error('Gagal membayar')
 * - toast.info('Username sudah terpakai')
 */
export function Toaster() {
  return (
    <Sonner
      theme="dark"
      position="top-right"
      toastOptions={{
        style: {
          background: 'linear-gradient(135deg, #1a1a1a 0%, #0a0a0a 100%)',
          border: '1px solid rgba(212, 175, 55, 0.5)',
          borderRadius: '12px',
          boxShadow: '0 0 20px rgba(212, 175, 55, 0.2)',
          color: '#ffffff',
        },
      }}
    />
  );
}

// Custom toast functions with gold theming
export const toast = {
  success: (message: string, description?: string) => {
    sonnerToast.success(message, {
      description,
      duration: 4000,
      style: {
        background: 'linear-gradient(135deg, #1a1a1a 0%, #0a0a0a 100%)',
        border: '1px solid #D4AF37',
        borderRadius: '12px',
      },
      icon: '✨',
    });
  },
  
  error: (message: string, description?: string) => {
    sonnerToast.error(message, {
      description,
      duration: 5000,
      style: {
        background: 'linear-gradient(135deg, #1a1a1a 0%, #0a0a0a 100%)',
        border: '1px solid #ef4444',
        borderRadius: '12px',
      },
    });
  },
  
  info: (message: string, description?: string) => {
    sonnerToast.info(message, {
      description,
      duration: 4000,
      style: {
        background: 'linear-gradient(135deg, #1a1a1a 0%, #0a0a0a 100%)',
        border: '1px solid #3b82f6',
        borderRadius: '12px',
      },
    });
  },
  
  warning: (message: string, description?: string) => {
    sonnerToast.warning(message, {
      description,
      duration: 4000,
      style: {
        background: 'linear-gradient(135deg, #1a1a1a 0%, #0a0a0a 100%)',
        border: '1px solid #f59e0b',
        borderRadius: '12px',
      },
    });
  },
  
  promise: <T,>(
    promise: Promise<T>,
    options: {
      loading: string;
      success: string | ((data: T) => string);
      error: string | ((error: Error) => string);
    }
  ) => {
    return sonnerToast.promise(promise, {
      ...options,
      style: {
        background: 'linear-gradient(135deg, #1a1a1a 0%, #0a0a0a 100%)',
        border: '1px solid rgba(212, 175, 55, 0.5)',
        borderRadius: '12px',
      },
    });
  },
};
