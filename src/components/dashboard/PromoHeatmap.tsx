/**
 * Promo Heatmap Component
 * Visualizes when promo clicks are highest
 */

"use client";

import { useMemo } from "react";
import { cn } from "@/lib/utils";

interface PromoHeatmapProps {
  data: Array<{
    hour: number; // 0-23
    day: number; // 0-6 (Sunday-Saturday)
    clicks: number;
    conversions: number;
  }>;
  className?: string;
}

// Color scale based on intensity
function getHeatColor(value: number, max: number): string {
  const intensity = value / max;
  
  if (intensity < 0.2) return "bg-zinc-800";
  if (intensity < 0.4) return "bg-amber-900/50";
  if (intensity < 0.6) return "bg-amber-700/60";
  if (intensity < 0.8) return "bg-amber-500/70";
  return "bg-amber-400";
}

const DAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function PromoHeatmap({ data, className }: PromoHeatmapProps) {
  // Calculate max clicks for color scaling
  const maxClicks = useMemo(() => {
    return Math.max(...data.map((d) => d.clicks), 1);
  }, [data]);

  // Create a lookup map for quick access
  const dataMap = useMemo(() => {
    const map = new Map<string, { clicks: number; conversions: number }>();
    data.forEach((d) => {
      map.set(`${d.day}-${d.hour}`, { clicks: d.clicks, conversions: d.conversions });
    });
    return map;
  }, [data]);

  // Calculate conversion rate
  const totalClicks = data.reduce((sum, d) => sum + d.clicks, 0);
  const totalConversions = data.reduce((sum, d) => sum + d.conversions, 0);
  const conversionRate = totalClicks > 0 ? (totalConversions / totalClicks) * 100 : 0;

  // Find peak time
  const peakTime = useMemo(() => {
    if (data.length === 0) return null;
    const peak = data.reduce((max, d) => d.clicks > max.clicks ? d : max, data[0]);
    return {
      day: DAYS[peak.day],
      hour: `${peak.hour}:00`,
      clicks: peak.clicks,
    };
  }, [data]);

  return (
    <div className={cn("space-y-4", className)}>
      {/* Header Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
          <p className="text-zinc-400 text-sm">Total Klik</p>
          <p className="text-2xl font-bold text-white">{totalClicks.toLocaleString("id-ID")}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
          <p className="text-zinc-400 text-sm">Konversi</p>
          <p className="text-2xl font-bold text-emerald-400">{totalConversions.toLocaleString("id-ID")}</p>
        </div>
        <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
          <p className="text-zinc-400 text-sm">Tingkat Konversi</p>
          <p className="text-2xl font-bold text-amber-400">{conversionRate.toFixed(1)}%</p>
        </div>
      </div>

      {/* Peak Time */}
      {peakTime && (
        <div className="bg-gradient-to-r from-amber-500/10 to-yellow-500/10 rounded-xl p-4 border border-amber-500/30">
          <p className="text-amber-400 text-sm">🔥 Waktu Teramai</p>
          <p className="text-white font-semibold">
            {peakTime.day} pukul {peakTime.hour} ({peakTime.clicks} klik)
          </p>
        </div>
      )}

      {/* Heatmap Grid */}
      <div className="overflow-x-auto">
        <div className="min-w-[600px]">
          {/* Hour Labels */}
          <div className="flex mb-2">
            <div className="w-10 flex-shrink-0" />
            {HOURS.filter((h) => h % 3 === 0).map((hour) => (
              <div
                key={hour}
                className="flex-1 text-center text-xs text-zinc-500"
              >
                {hour.toString().padStart(2, "0")}
              </div>
            ))}
          </div>

          {/* Grid */}
          <div className="space-y-1">
            {DAYS.map((day, dayIndex) => (
              <div key={day} className="flex items-center gap-1">
                {/* Day Label */}
                <div className="w-10 text-xs text-zinc-500 flex-shrink-0">
                  {day}
                </div>
                
                {/* Hour Cells */}
                <div className="flex-1 flex gap-0.5">
                  {HOURS.map((hour) => {
                    const cellData = dataMap.get(`${dayIndex}-${hour}`);
                    const clicks = cellData?.clicks || 0;
                    
                    return (
                      <div
                        key={hour}
                        className={cn(
                          "flex-1 h-6 rounded-sm transition-colors cursor-pointer",
                          getHeatColor(clicks, maxClicks),
                          "hover:ring-2 hover:ring-amber-400/50"
                        )}
                        title={`${day} ${hour}:00 - ${clicks} klik`}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Legend */}
          <div className="flex items-center justify-end gap-2 mt-4">
            <span className="text-xs text-zinc-500">Sedikit</span>
            <div className="flex gap-0.5">
              <div className="w-4 h-4 rounded-sm bg-zinc-800" />
              <div className="w-4 h-4 rounded-sm bg-amber-900/50" />
              <div className="w-4 h-4 rounded-sm bg-amber-700/60" />
              <div className="w-4 h-4 rounded-sm bg-amber-500/70" />
              <div className="w-4 h-4 rounded-sm bg-amber-400" />
            </div>
            <span className="text-xs text-zinc-500">Banyak</span>
          </div>
        </div>
      </div>

      {/* Insights */}
      <div className="bg-zinc-800/30 rounded-xl p-4 border border-zinc-700/50">
        <h4 className="text-white font-semibold mb-2">💡 Insights</h4>
        <ul className="text-sm text-zinc-400 space-y-1">
          {peakTime && (
            <li>• Promo paling efektif pada {peakTime.day} pukul {peakTime.hour}</li>
          )}
          {conversionRate > 5 && (
            <li>• Tingkat konversi tinggi ({conversionRate.toFixed(1)}%) - pertahankan strategi ini!</li>
          )}
          {conversionRate < 2 && (
            <li>• Tingkat konversi rendah - pertimbangkan untuk menawarkan diskon lebih besar</li>
          )}
          <li>• Sebaiknya publikasikan promo 2-3 jam sebelum jam sibuk</li>
        </ul>
      </div>
    </div>
  );
}
