"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export type StatusType = "optimal" | "warning" | "critical" | "info";

interface StatusChipProps {
  status: StatusType;
  label: string;
  className?: string;
}

// Menggunakan HEX statis tema desain Stitch AI Hydrotix
const statusStyles: Record<StatusType, string> = {
  optimal: "bg-[#abd556]/10 border-[#abd556]/20 text-[#abd556]",
  warning: "bg-[#ffb955]/10 border-[#ffb955]/20 text-[#ffb955]",
  critical: "bg-[#ffb4ab]/10 border-[#ffb4ab]/20 text-[#ffb4ab]",
  info: "bg-[#97f3e2]/10 border-[#97f3e2]/20 text-[#97f3e2]",
};

const dotStyles: Record<StatusType, string> = {
  optimal: "bg-[#abd556] shadow-[0_0_8px_#abd556]",
  warning: "bg-[#ffb955] shadow-[0_0_8px_#ffb955]",
  critical: "bg-[#ffb4ab] shadow-[0_0_8px_#ffb4ab]",
  info: "bg-[#97f3e2] shadow-[0_0_8px_#97f3e2]",
};

export function StatusChip({ status, label, className }: StatusChipProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[10px] font-bold tracking-wider uppercase font-['Plus_Jakarta_Sans',sans-serif]",
        statusStyles[status],
        className
      )}
    >
      <span className={cn("w-1.5 h-1.5 rounded-full", dotStyles[status])} />
      {label}
    </div>
  );
}