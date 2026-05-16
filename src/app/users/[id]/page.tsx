"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { 
  ChevronLeft,
  Edit,
  KeyRound,
  Mail,
  Ban,
  Loader2,
  User as UserIcon
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { getUserById, User } from "@/lib/firestore-service";

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  const [activeTab, setActiveTab] = useState("info");
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (id) {
        const data = await getUserById(id);
        setUser(data);
        setLoading(false);
      }
    };
    fetchUser();
  }, [id]);

  if (loading) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 font-['Plus_Jakarta_Sans',sans-serif]">
          <Loader2 className="w-10 h-10 text-primary-fixed animate-spin" />
          <p className="text-on-surface-variant animate-pulse">Memuat data pengguna...</p>
        </div>
      </AppShell>
    );
  }

  if (!user) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6 font-['Plus_Jakarta_Sans',sans-serif]">
          <div className="w-20 h-20 rounded-full bg-error/10 flex items-center justify-center text-error">
            <UserIcon className="w-10 h-10" />
          </div>
          <div className="text-center">
            <h2 className="font-['DM_Serif_Display',serif] text-[32px] text-white">Pengguna Tidak Ditemukan</h2>
            <p className="text-on-surface-variant mt-2">ID yang diminta tidak ada dalam direktori HydroSense.</p>
          </div>
          <button 
            onClick={() => router.push("/users")}
            className="px-6 py-2.5 bg-surface-container-high border border-outline-variant rounded-lg text-white hover:bg-surface-variant transition-colors"
          >
            Kembali ke Direktori
          </button>
        </div>
      </AppShell>
    );
  }

  // Format Helper
  const joinedDate = user.createdAt?.toDate() ? user.createdAt.toDate().toLocaleDateString("id-ID", { day: '2-digit', month: 'short', year: 'numeric' }) : "-";
  const initials = user.fullName.substring(0, 2).toUpperCase();

  return (
    <AppShell>
      <div className="flex-1 flex flex-col items-center min-h-screen py-8 font-['Plus_Jakarta_Sans',sans-serif]">
        
        {/* Tombol Kembali (Kiri Atas) */}
        <div className="w-full max-w-4xl mb-6">
           <button 
            onClick={() => router.push("/users")}
            className="flex items-center gap-2 text-on-surface-variant hover:text-white transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            <span className="font-medium">Kembali ke Daftar</span>
          </button>
        </div>

        {/* Card Profil Utama (Adaptasi Panel Kanan) */}
        <div className="w-full max-w-4xl bg-[#16202e] rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.3)] border border-outline-variant/50 overflow-hidden flex flex-col relative">
          
          {/* Ambient Glow Latar */}
          <div 
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'radial-gradient(circle at top left, rgba(151, 244, 226, 0.05) 0%, transparent 50%)' }}
          />

          {/* User Identity Section */}
          <div className="px-8 py-10 flex flex-col items-center border-b border-outline-variant/30 text-center relative z-10">
            <div className="w-24 h-24 rounded-full overflow-hidden mb-5 border-2 border-primary-container bg-primary-container/20 flex items-center justify-center text-primary-fixed text-3xl font-bold font-['DM_Serif_Display',serif] shadow-[0_0_20px_rgba(10,124,110,0.3)]">
              {initials}
            </div>
            
            <h2 className="font-['DM_Serif_Display',serif] text-[32px] text-white mb-4">{user.fullName}</h2>
            
            <div className="flex flex-wrap justify-center gap-3">
              <span className="flex items-center gap-1.5 px-4 py-1.5 bg-[#abd556]/10 text-[#abd556] border border-[#abd556]/20 rounded-full font-bold text-[11px] tracking-[0.05em] uppercase">
                <div className="w-2 h-2 rounded-full bg-[#abd556]"></div>
                Aktif
              </span>
              <span className="px-4 py-1.5 bg-[#2c3545] text-white border border-outline-variant/50 rounded-full font-bold text-[11px] tracking-[0.05em] uppercase">
                {user.role}
              </span>
              <span className="px-4 py-1.5 bg-[#97f3e2]/10 text-[#97f3e2] border border-[#97f3e2]/20 rounded-full font-bold text-[11px] tracking-[0.05em] uppercase">
                HaaS
              </span>
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="flex border-b border-outline-variant/50 px-6 pt-2 bg-[#121c2a]/50 relative z-10">
            {[
              { id: "info", label: "Info" },
              { id: "perangkat", label: "Perangkat" },
              { id: "alert", label: "Alert (0)" },
              { id: "log", label: "Log" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-4 font-medium text-[16px] transition-colors relative ${
                  activeTab === tab.id 
                    ? "text-primary-fixed border-b-2 border-primary-fixed" 
                    : "text-on-surface-variant hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content Area */}
          <div className="p-8 relative z-10 bg-[#121c2a]/30 min-h-[400px] flex flex-col">
            
            {activeTab === "info" && (
              <div className="flex flex-col md:flex-row gap-8 flex-1">
                {/* Detail Data Grid */}
                <div className="bg-[#17202F] rounded-xl p-8 border border-outline-variant/30 relative flex-1 shadow-inner">
                  <div className="absolute top-0 left-0 w-full h-[1px] bg-white opacity-10 rounded-t-xl"></div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-6">
                    <div>
                      <p className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase mb-2">Email</p>
                      <p className="font-['JetBrains_Mono',monospace] text-[16px] text-white truncate">{user.email}</p>
                    </div>
                    <div>
                      <p className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase mb-2">No. HP</p>
                      <p className="font-['JetBrains_Mono',monospace] text-[16px] text-white">{user.phone || "-"}</p>
                    </div>
                    <div>
                      <p className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase mb-2">Role</p>
                      <p className="text-[16px] text-white">Operator / {user.role}</p>
                    </div>
                    <div>
                      <p className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase mb-2">Status</p>
                      <p className="text-[16px] text-white">Terverifikasi</p>
                    </div>
                    <div>
                      <p className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase mb-2">Bergabung</p>
                      <p className="font-['JetBrains_Mono',monospace] text-[16px] text-white">{joinedDate}</p>
                    </div>
                    <div>
                      <p className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase mb-2">Terakhir Login</p>
                      <p className="font-['JetBrains_Mono',monospace] text-[16px] text-white">Hari ini</p>
                    </div>
                  </div>
                </div>

                {/* Quick Actions Panel */}
                <div className="w-full md:w-64 space-y-4 shrink-0">
                  <h4 className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase mb-4">Tindakan Cepat</h4>
                  <button className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg border border-primary-container text-primary-fixed hover:bg-primary-container/10 transition-colors font-medium text-[14px]">
                    <Edit className="w-5 h-5" /> Edit Profil
                  </button>
                  <button className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg border border-outline-variant text-white hover:bg-[#2c3545] transition-colors font-medium text-[14px]">
                    <KeyRound className="w-5 h-5" /> Reset Password
                  </button>
                  <button className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-lg border border-outline-variant text-white hover:bg-[#2c3545] transition-colors font-medium text-[14px]">
                    <Mail className="w-5 h-5" /> Kirim Pesan
                  </button>
                </div>
              </div>
            )}

            {/* Placeholder untuk tab lain */}
            {activeTab !== "info" && (
              <div className="flex-1 flex items-center justify-center">
                <p className="text-outline-variant italic">Data {tabLabel(activeTab)} belum tersedia.</p>
              </div>
            )}
            
          </div>

          {/* Footer Action (Danger Zone) */}
          <div className="p-6 border-t border-outline-variant/50 bg-[#212a39] relative z-10 flex justify-end">
            <button className="flex items-center justify-center gap-2 py-3 px-6 rounded-lg border border-error text-error hover:bg-error/10 transition-colors font-medium text-[16px]">
              <Ban className="w-5 h-5" />
              Nonaktifkan Akun
            </button>
          </div>

        </div>
      </div>
    </AppShell>
  );
}

// Simple helper untuk placeholder
function tabLabel(id: string) {
  if (id === "perangkat") return "Perangkat";
  if (id === "alert") return "Alert";
  if (id === "log") return "Log";
  return "";
}