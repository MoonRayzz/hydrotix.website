"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Radio, 
  BarChart3, 
  Settings, 
  LogOut,
  AlertTriangle,
  Users,
  ClipboardList,
  UploadCloud,
  Bell,
  Settings2,
  PlusCircle,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: Users, label: "Users", href: "/users" },
  { icon: Radio, label: "Devices", href: "/devices" },
  { icon: UploadCloud, label: "Firmware OTA", href: "/ota" },
  { icon: ClipboardList, label: "Audit Logs", href: "/logs" },
  { icon: BarChart3, label: "Analytics", href: "/analytics" },
  { icon: Settings2, label: "Global Setpoints", href: "/setpoints" },
  { icon: Bell, label: "Notifications", href: "/notifications" },
];

interface SidebarProps {
  onClose?: () => void;
}

export function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-[240px] h-screen bg-[#050e1d] border-r border-[#313949] py-8 flex flex-col relative font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Mobile Close Button */}
      <button 
        onClick={onClose}
        className="lg:hidden absolute top-4 right-4 p-2 text-outline-variant hover:text-white transition-colors"
      >
        <X className="w-5 h-5" />
      </button>

      <div className="px-6 mb-12 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-[#97f3e2] flex items-center justify-center text-[#00201b]">
          <span className="font-['DM_Serif_Display',serif] font-bold text-2xl">H</span>
        </div>
        <div>
          <h1 className="font-['DM_Serif_Display',serif] text-[22px] text-white leading-none">Hydrotix</h1>
          <p className="text-[10px] font-bold tracking-[0.15em] text-on-surface-variant uppercase mt-1">Admin Portal</p>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1 overflow-y-auto custom-scrollbar">
        <div className="px-3 mb-3">
          <p className="text-[10px] font-bold text-outline uppercase tracking-[0.2em]">Management</p>
        </div>
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group relative",
                isActive 
                  ? "bg-[#97f3e2]/10 text-[#97f3e2] font-bold border-r-2 border-[#97f3e2]" 
                  : "text-on-surface-variant hover:bg-[#121c2a] hover:text-white border-r-2 border-transparent"
              )}
            >
              <item.icon className={cn("w-5 h-5", isActive ? "text-[#97f3e2]" : "text-outline group-hover:text-[#97f3e2]")} />
              <span className="text-[14px]">{item.label}</span>
            </Link>
          );
        })}

        <div className="px-3 mt-8 mb-3">
          <p className="text-[10px] font-bold text-outline uppercase tracking-[0.2em]">System</p>
        </div>
        <Link
          href="/provisioning"
          onClick={onClose}
          className={cn(
            "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group relative",
            pathname === "/provisioning" 
              ? "bg-[#97f3e2]/10 text-[#97f3e2] font-bold border-r-2 border-[#97f3e2]" 
              : "text-on-surface-variant hover:bg-[#121c2a] hover:text-white border-r-2 border-transparent"
          )}
        >
          <PlusCircle className={cn("w-5 h-5", pathname === "/provisioning" ? "text-[#97f3e2]" : "text-outline group-hover:text-[#97f3e2]")} />
          <span className="text-[14px]">Provisioning</span>
        </Link>
      </nav>

      <div className="px-6 mt-auto space-y-4 pt-4">
        <button className="w-full py-3 bg-[#ffb4ab]/10 text-[#ffb4ab] border border-[#ffb4ab]/30 rounded-lg font-bold text-[11px] uppercase tracking-wider hover:bg-[#ffb4ab]/20 transition-colors flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          Emergency Stop
        </button>
        
        <div className="pt-4 border-t border-[#313949] space-y-1">
          <Link href="/settings" onClick={onClose} className="flex items-center gap-3 px-4 py-2 text-on-surface-variant hover:text-white transition-colors text-[14px] font-medium">
            <Settings className="w-5 h-5 text-outline" />
            Config
          </Link>
          <Link href="/login" onClick={onClose} className="w-full flex items-center gap-3 px-4 py-2 text-on-surface-variant hover:text-error transition-colors text-[14px] font-medium">
            <LogOut className="w-5 h-5 text-outline" />
            Logout
          </Link>
        </div>
      </div>
    </aside>
  );
}