"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, CameraOff, CheckCircle, XCircle, Loader2, X } from "lucide-react";

interface QRScannerProps {
  onScanSuccess: (decodedText: string) => void;
  onError?: (error: string) => void;
}

// QR Code validation result
interface ValidationResult {
  valid: boolean;
  message: string;
  userName?: string;
  tier?: string;
}

export default function QRScanner({ onScanSuccess, onError }: QRScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [lastResult, setLastResult] = useState<ValidationResult | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const scannerRef = useRef<HTMLDivElement>(null);
  const html5QrCodeRef = useRef<any>(null);

  // Initialize scanner
  useEffect(() => {
    // Dynamically import html5-qrcode only on client side
    const initScanner = async () => {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        html5QrCodeRef.current = new Html5Qrcode("qr-reader");
      } catch (error) {
        console.error("Failed to load QR scanner:", error);
      }
    };

    initScanner();

    return () => {
      if (html5QrCodeRef.current?.isScanning) {
        html5QrCodeRef.current.stop().catch(console.error);
      }
    };
  }, []);

  // Start scanning
  const startScanning = useCallback(async () => {
    if (!html5QrCodeRef.current) return;

    try {
      const devices = await html5QrCodeRef.current.getCameras();
      if (devices.length === 0) {
        setHasPermission(false);
        return;
      }

      // Prefer back camera
      const cameraId = devices.find((d: any) => d.label.toLowerCase().includes("back"))?.id || devices[0].id;

      await html5QrCodeRef.current.start(
        cameraId,
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        },
        async (decodedText: string) => {
          // Pause scanning while validating
          await html5QrCodeRef.current.pause();
          
          // Validate the QR code
          setIsValidating(true);
          try {
            const result = await validateQRCode(decodedText);
            setLastResult(result);
            
            if (result.valid) {
              onScanSuccess(decodedText);
            } else if (onError) {
              onError(result.message);
            }
          } catch (error) {
            console.error("Validation error:", error);
          } finally {
            setIsValidating(false);
            // Resume scanning after delay
            setTimeout(() => {
              html5QrCodeRef.current.resume();
              setLastResult(null);
            }, 2000);
          }
        },
        () => {} // Ignore errors during scanning
      );

      setHasPermission(true);
      setIsScanning(true);
    } catch (error) {
      console.error("Failed to start scanner:", error);
      setHasPermission(false);
    }
  }, [onScanSuccess, onError]);

  // Stop scanning
  const stopScanning = useCallback(async () => {
    if (html5QrCodeRef.current?.isScanning) {
      await html5QrCodeRef.current.stop();
    }
    setIsScanning(false);
    setLastResult(null);
  }, []);

  // Toggle scanning
  const toggleScanning = () => {
    if (isScanning) {
      stopScanning();
    } else {
      startScanning();
    }
  };

  // Validate QR code - in real app, this would call an API
  const validateQRCode = async (qrData: string): Promise<ValidationResult> => {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Parse QR data (in real app, this would be a JWT or encrypted token)
    try {
      const data = JSON.parse(qrData);
      
      // Check if valid format
      if (!data.userId || !data.venueId) {
        return { valid: false, message: "QR Code tidak valid" };
      }

      // Return mock valid result
      return {
        valid: true,
        message: "Check-in berhasil!",
        userName: data.userName || "John Doe",
        tier: data.tier || "VIP",
      };
    } catch {
      // For demo, accept any non-empty string
      if (qrData.length > 0) {
        return {
          valid: true,
          message: "Check-in berhasil!",
          userName: "Demo User",
          tier: "Gold",
        };
      }
      return { valid: false, message: "QR Code tidak valid" };
    }
  };

  return (
    <div className="bg-obsidian rounded-2xl border border-gray-800 overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-gray-800 flex items-center justify-between">
        <h3 className="font-bold text-soft-white flex items-center gap-2">
          <Camera className="h-5 w-5 text-metallic-gold" />
          QR Code Scanner
        </h3>
        <button
          onClick={toggleScanning}
          className={`px-4 py-2 rounded-lg font-medium text-sm transition-all ${
            isScanning
              ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
              : "bg-metallic-gold/20 text-metallic-gold hover:bg-metallic-gold/30"
          }`}
        >
          {isScanning ? "Stop" : "Start Scan"}
        </button>
      </div>

      {/* Scanner Area */}
      <div className="relative">
        <div id="qr-reader" ref={scannerRef} className="w-full aspect-square" />

        {/* Overlay when not scanning */}
        {!isScanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-obsidian">
            <div className="p-4 bg-metallic-gold/10 rounded-full mb-4">
              <CameraOff className="h-12 w-12 text-gray-500" />
            </div>
            <p className="text-gray-400 text-center px-4">
              {hasPermission === false
                ? "Kamera tidak tersedia"
                : "Klik 'Start Scan' untuk memulai"}
            </p>
            <button
              onClick={startScanning}
              className="mt-4 px-6 py-2 bg-metallic-gold text-deep-black font-bold rounded-lg hover:bg-yellow-400 transition-colors"
            >
              Buka Kamera
            </button>
          </div>
        )}

        {/* Scanning frame overlay */}
        {isScanning && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-64 h-64 border-2 border-metallic-gold/50 rounded-2xl relative">
              {/* Corner markers */}
              <div className="absolute -top-1 -left-1 w-8 h-8 border-t-4 border-l-4 border-metallic-gold rounded-tl-lg" />
              <div className="absolute -top-1 -right-1 w-8 h-8 border-t-4 border-r-4 border-metallic-gold rounded-tr-lg" />
              <div className="absolute -bottom-1 -left-1 w-8 h-8 border-b-4 border-l-4 border-metallic-gold rounded-bl-lg" />
              <div className="absolute -bottom-1 -right-1 w-8 h-8 border-b-4 border-r-4 border-metallic-gold rounded-br-lg" />
            </div>
          </div>
        )}

        {/* Validation Result Overlay */}
        <AnimatePresence>
          {lastResult && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className={`absolute inset-0 flex items-center justify-center ${
                lastResult.valid ? "bg-green-500/20" : "bg-red-500/20"
              } backdrop-blur-sm`}
            >
              <div className="bg-obsidian rounded-2xl p-6 border border-gray-700 m-4 text-center">
                {isValidating ? (
                  <Loader2 className="h-12 w-12 text-metallic-gold animate-spin mx-auto mb-4" />
                ) : lastResult.valid ? (
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                ) : (
                  <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                )}
                <p className="text-lg font-bold text-soft-white mb-1">
                  {lastResult.message}
                </p>
                {lastResult.valid && lastResult.userName && (
                  <p className="text-gray-400 text-sm">
                    {lastResult.userName} • {lastResult.tier}
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Instructions */}
      <div className="p-4 border-t border-gray-800">
        <p className="text-xs text-gray-500 text-center">
          Arahkan kamera ke QR Code pada kartu VIP member untuk validasi
        </p>
      </div>
    </div>
  );
}
