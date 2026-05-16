"use client";

import React from "react";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface SensorCardProps {
  title: string;
  value: string | number;
  unit: string;
  icon: LucideIcon;
  trend: "up" | "down" | "stable";
  status: "optimal" | "warning" | "critical";
  className?: string;
}

export function SensorCard({ 
  title, 
  value, 
  unit, 
  icon: Icon, 
  trend, 
  status,
  className 
}: SensorCardProps) {
  
  const getStatusColors = () => {
    if (status === "optimal") return "bg-[#abd556]/10 text-[#abd556]";
    if (status === "warning") return "bg-[#ffb955]/10 text-[#ffb955]";
    return "bg-[#ffb4ab]/10 text-[#ffb4ab]";
  };

  const getTrendColors = () => {
    if (trend === "up") return "bg-[#abd556]/10 text-[#abd556]";
    if (trend === "down") return "bg-[#ffb4ab]/10 text-[#ffb4ab]";
    return "bg-[#313949] text-[#879390]";
  };

  return (
    <div 
      className={cn(
        "bg-[#121c2a] rounded-xl border p-6 relative overflow-hidden group transition-all cursor-pointer",
        status === "critical" ? "border-[#ffb4ab]/50 shadow-[0_0_15px_rgba(255,180,171,0.1)]" : "border-[#313949] hover:border-outline-variant",
        className
      )}
      onClick={() => window.location.href = "/analytics"}
    >
      {/* Garis merah berkedip tipis jika kritis */}
      {status === "critical" && (
        <div className="absolute top-0 left-0 w-full h-[2px] bg-[#ffb4ab] shadow-[0_0_10px_#ffb4ab]"></div>
      )}

      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center transition-colors", getStatusColors())}>
            <Icon className="w-5 h-5" />
          </div>
          <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[11px] font-bold text-outline uppercase tracking-wider group-hover:text-white transition-colors">
            {title}
          </span>
        </div>
        <div className={cn("px-2 py-1 rounded-md text-[10px] font-['JetBrains_Mono',monospace] font-bold", getTrendColors())}>
          {trend === "up" ? "↑" : trend === "down" ? "↓" : "↔"}
        </div>
      </div>

      <div className="flex items-baseline gap-1.5 relative z-10">
        <span className="font-['DM_Serif_Display',serif] text-[36px] text-white tracking-tight leading-none">{value}</span>
        <span className="font-['Plus_Jakarta_Sans',sans-serif] text-[14px] text-on-surface-variant font-medium">{unit}</span>
      </div>

      {/* Sparkline Mockup Background */}
      <div className="absolute bottom-0 left-0 w-full h-12 opacity-20 group-hover:opacity-50 transition-opacity pointer-events-none">
        <svg className="w-full h-full stroke-[#7bd7c6] fill-none stroke-2" preserveAspectRatio="none" viewBox="0 0 100 30">
          <path d="M0 25 Q 10 15, 20 22 T 40 10 T 60 18 T 80 5 T 100 12" />
        </svg>
      </div>
    </div>
  );
}