"use client";

import { useState } from "react";
import QRScanner from "@/components/dashboard/QRScanner";

interface ScanLog {
  id: string;
  userName: string;
  tier: string;
  timestamp: Date;
  status: "success" | "failed";
}

export default function OwnerScannerClient() {
  const [scanHistory, setScanHistory] = useState<ScanLog[]>([]);

  // Handle successful scan
  const handleScanSuccess = async (qrData: string) => {
    // Parse QR data
    try {
      const data = JSON.parse(qrData);
      
      // Add to scan history
      const newLog: ScanLog = {
        id: Date.now().toString(),
        userName: data.userName || "Unknown",
        tier: data.tier || "Regular",
        timestamp: new Date(),
        status: "success",
      };
      
      setScanHistory((prev) => [newLog, ...prev].slice(0, 10));
      
      // In production, call API to check in the user
      // await fetch('/api/owner/checkin', { ... });
    } catch {
      // For demo, add a mock entry
      const newLog: ScanLog = {
        id: Date.now().toString(),
        userName: "Demo User",
        tier: "VIP",
        timestamp: new Date(),
        status: "success",
      };
      
      setScanHistory((prev) => [newLog, ...prev].slice(0, 10));
    }
  };

  // Handle scan error
  const handleScanError = (error: string) => {
    console.error("Scan error:", error);
    
    // Add failed entry to history
    const newLog: ScanLog = {
      id: Date.now().toString(),
      userName: "Invalid QR",
      tier: "-",
      timestamp: new Date(),
      status: "failed",
    };
    
    setScanHistory((prev) => [newLog, ...prev].slice(0, 10));
  };

  return (
    <div className="min-h-screen bg-deep-black text-soft-white p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">QR Scanner</h1>
        <p className="text-gray-400">Scan member QR codes for check-in validation</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Scanner */}
        <div>
          <QRScanner
            onScanSuccess={handleScanSuccess}
            onError={handleScanError}
          />
        </div>

        {/* Scan History */}
        <div className="bg-obsidian rounded-2xl border border-gray-800 overflow-hidden">
          <div className="p-4 border-b border-gray-800">
            <h3 className="font-bold text-soft-white">Recent Scans</h3>
          </div>
          
          <div className="divide-y divide-gray-800 max-h-[500px] overflow-y-auto">
            {scanHistory.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <p>No scans yet</p>
                <p className="text-sm mt-1">Scan a QR code to see results here</p>
              </div>
            ) : (
              scanHistory.map((scan) => (
                <div
                  key={scan.id}
                  className="p-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${
                      scan.status === "success" ? "bg-green-500" : "bg-red-500"
                    }`} />
                    <div>
                      <p className="font-medium text-soft-white">{scan.userName}</p>
                      <p className="text-sm text-gray-500">
                        {scan.timestamp.toLocaleTimeString("id-ID")}
                      </p>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    scan.status === "success"
                      ? "bg-green-500/10 text-green-400"
                      : "bg-red-500/10 text-red-400"
                  }`}>
                    {scan.tier}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
