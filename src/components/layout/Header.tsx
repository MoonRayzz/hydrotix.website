"use client";

import React from "react";
import { Search, Bell, Moon, User as UserIcon, Menu, LogOut } from "lucide-react";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";

interface HeaderProps {
  onMenuClick?: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <header className="h-[72px] fixed top-0 right-0 left-0 lg:left-[240px] z-40 bg-[#121c2a]/80 backdrop-blur-xl border-b border-[#313949] flex justify-between items-center px-4 md:px-8 font-['Plus_Jakarta_Sans',sans-serif]">
      <div className="flex items-center gap-4 flex-1">
        {/* Mobile Menu Button */}
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 text-outline-variant hover:text-white transition-colors"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div className="hidden md:block flex-1 max-w-md">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-outline group-focus-within:text-[#97f3e2] transition-colors" />
            <input 
              type="text" 
              placeholder="Cari perangkat, aktivitas log, atau tenant..." 
              className="w-full bg-[#050e1d] border border-[#313949] rounded-lg pl-10 pr-4 py-2.5 text-[14px] text-white placeholder:text-outline-variant focus:outline-none focus:border-[#97f3e2] focus:ring-1 focus:ring-[#97f3e2] transition-all"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        {/* Status System Badge */}
        <div className="hidden sm:flex items-center gap-2 bg-[#abd556]/10 border border-[#abd556]/20 rounded-full px-4 py-1.5 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#abd556] animate-pulse shadow-[0_0_8px_#abd556]" />
          <span className="text-[10px] font-bold text-[#abd556] uppercase tracking-wider">Semua Sistem Optimal</span>
        </div>

        <div className="h-6 w-px bg-[#313949] mx-1 md:mx-2" />

        <div className="flex items-center gap-1 md:gap-2">
          <button 
            className="p-2 rounded-full text-outline-variant hover:bg-[#16202e] hover:text-white transition-colors" 
            onClick={() => window.location.href = "/notifications"}
          >
            <Bell className="w-5 h-5" />
          </button>
          <button 
            className="p-2 rounded-full text-outline-variant hover:bg-[#16202e] hover:text-white transition-colors hidden sm:flex" 
            onClick={() => alert("Night mode calibration in progress...")}
          >
            <Moon className="w-5 h-5" />
          </button>
          <button 
            className="p-2 rounded-full text-outline-variant hover:bg-[#16202e] hover:text-white transition-colors" 
            onClick={() => window.location.href = "/users"}
          >
            <UserIcon className="w-5 h-5" />
          </button>
          <button 
            className="p-2 rounded-full text-outline-variant hover:bg-[#ffb4ab]/10 hover:text-[#ffb4ab] transition-colors" 
            onClick={handleLogout}
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}