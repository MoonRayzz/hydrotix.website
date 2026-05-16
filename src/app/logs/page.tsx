"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { 
  Search, 
  Download, 
  Calendar, 
  X,
  ChevronLeft,
  ChevronRight,
  Filter,
  MonitorSmartphone,
  ShieldCheck,
  ExternalLink,
  User as UserIcon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { subscribeToLogs, Log, getUserById, User } from "@/lib/firestore-service";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State untuk Panel Detail Log
  const [selectedLog, setSelectedLog] = useState<Log | null>(null);
  const [logActor, setLogActor] = useState<User | null>(null);

  useEffect(() => {
    const unsub = subscribeToLogs((data) => {
      setLogs(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // Ambil detail User (Aktor) setiap kali sebuah Log diklik
  useEffect(() => {
    const fetchActor = async () => {
      if (selectedLog && selectedLog.userId && selectedLog.userId !== "system") {
        try {
          const actorData = await getUserById(selectedLog.userId);
          setLogActor(actorData);
        } catch (error) {
          setLogActor(null);
        }
      } else {
        setLogActor(null);
      }
    };
    fetchActor();
  }, [selectedLog]);

  // =========================================================================
  // HELPER ANTI-ERROR UNTUK FIREBASE TIMESTAMP ({seconds, nanoseconds})
  // =========================================================================
  const getSafeDate = (timestamp: any): Date | null => {
    if (!timestamp) return null;
    // 1. Jika masih memiliki fungsi toDate bawaan Firestore
    if (typeof timestamp.toDate === 'function') return timestamp.toDate();
    // 2. Jika fungsi hilang tapi object {seconds, nanoseconds} masih ada
    if (timestamp.seconds) return new Date(timestamp.seconds * 1000);
    // 3. Jika sudah berbentuk JS Date
    if (timestamp instanceof Date) return timestamp;
    // 4. Fallback string parse
    const parsed = new Date(timestamp);
    return isNaN(parsed.getTime()) ? null : parsed;
  };

  const formatTableDate = (timestamp: any) => {
    const date = getSafeDate(timestamp);
    if (!date) return "-";
    return date.toLocaleDateString("id-ID", { 
      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" 
    });
  };

  const formatDrawerDate = (timestamp: any) => {
    const date = getSafeDate(timestamp);
    if (!date) return "-";
    // Menghasilkan format: 2026-05-16 19:24:15 UTC
    return date.toISOString().replace('T', ' ').substring(0, 19) + " UTC";
  };
  // =========================================================================

  const getLogTypeBadge = (note: string) => {
    const n = (note || "").toLowerCase();
    if (n.includes("login") || n.includes("auth")) {
      return <span className="inline-flex items-center px-2 py-1 rounded bg-[#2c3545] text-white border border-[#313949] text-[11px] font-medium tracking-wide">AUTENTIKASI</span>;
    }
    if (n.includes("setpoint") || n.includes("config") || n.includes("update")) {
      return <span className="inline-flex items-center px-2 py-1 rounded bg-[#ffb955]/10 text-[#ffb955] border border-[#ffb955]/20 text-[11px] font-medium tracking-wide">KONFIGURASI</span>;
    }
    if (n.includes("alert") || n.includes("kritis") || n.includes("error")) {
      return <span className="inline-flex items-center px-2 py-1 rounded bg-error/10 text-error border border-error/20 text-[11px] font-medium tracking-wide">SISTEM KRITIS</span>;
    }
    return <span className="inline-flex items-center px-2 py-1 rounded bg-[#97f3e2]/10 text-[#97f3e2] border border-[#97f3e2]/20 text-[11px] font-medium tracking-wide">SISTEM NORMAL</span>;
  };

  return (
    <AppShell>
      <div className="flex-1 flex flex-col min-h-screen relative font-['Plus_Jakarta_Sans',sans-serif] text-on-surface pb-12 overflow-hidden">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 px-2">
          <div>
            <h1 className="font-['DM_Serif_Display',serif] text-[32px] text-white leading-tight mb-2">Log Aktivitas Sistem</h1>
            <p className="text-on-surface-variant text-[16px]">Rekaman mutlak *immutable* dari seluruh tindakan pengguna dan event perangkat.</p>
          </div>
          
          <button className="bg-surface-bright text-white px-4 py-2.5 rounded-lg border border-outline-variant font-medium flex items-center gap-2 hover:bg-surface-variant transition-colors shrink-0 shadow-sm">
            <Download className="w-5 h-5 text-outline" />
            Ekspor Log (CSV)
          </button>
        </div>

        {/* Toolbar Data Table */}
        <div className="bg-[#17202F] rounded-t-xl border border-outline-variant/50 border-b-0 p-4 flex flex-col md:flex-row items-center justify-between gap-4 relative z-10">
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2 bg-[#050e1c] border border-[#313949] rounded-lg px-3 py-2 w-full sm:w-[320px] focus-within:border-primary-fixed focus-within:ring-1 focus-within:ring-primary-fixed transition-all">
              <Search className="w-5 h-5 text-outline" />
              <input type="text" placeholder="Cari ID log, aktor, atau pesan..." className="bg-transparent border-none outline-none text-[14px] text-white w-full placeholder:text-outline-variant" />
            </div>
            
            <button className="flex items-center gap-2 bg-[#121c2a] border border-[#313949] rounded-lg px-4 py-2 text-[14px] font-medium text-on-surface-variant hover:text-white transition-colors">
              <Calendar className="w-5 h-5" /> 7 Hari Terakhir
            </button>
            
            <button className="flex items-center gap-2 bg-[#121c2a] border border-[#313949] rounded-lg px-4 py-2 text-[14px] font-medium text-on-surface-variant hover:text-white transition-colors">
              <Filter className="w-5 h-5" /> Filter
            </button>
          </div>
        </div>

        {/* Table Area */}
        <div className="bg-[#121c2a] rounded-b-xl border border-outline-variant/50 overflow-hidden shadow-xl relative z-10">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-[#16202e] border-b border-[#313949]">
                <tr>
                  <th className="p-4 font-bold text-[12px] tracking-[0.05em] text-outline uppercase w-48">TIMESTAMP</th>
                  <th className="p-4 font-bold text-[12px] tracking-[0.05em] text-outline uppercase">KATEGORI</th>
                  <th className="p-4 font-bold text-[12px] tracking-[0.05em] text-outline uppercase">DESKRIPSI AKTIVITAS</th>
                  <th className="p-4 font-bold text-[12px] tracking-[0.05em] text-outline uppercase">AKTOR / SISTEM</th>
                  <th className="p-4 font-bold text-[12px] tracking-[0.05em] text-outline uppercase">TARGET</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#313949]">
                {loading && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-outline-variant">Memuat log aktivitas...</td>
                  </tr>
                )}
                {!loading && logs.map((log) => (
                  <tr 
                    key={log.id} 
                    onClick={() => setSelectedLog(log)}
                    className="hover:bg-[#1c2738] transition-colors cursor-pointer group"
                  >
                    <td className="p-4 text-[13px] font-['JetBrains_Mono',monospace] text-on-surface-variant">
                      {/* Aman dari error React Object Rendering */}
                      {formatTableDate(log.createdAt)}
                    </td>
                    <td className="p-4">
                      {getLogTypeBadge(log.note)}
                    </td>
                    <td className="p-4 text-[14px] text-white font-medium pr-8">
                      {log.note || "-"}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-surface-bright flex items-center justify-center text-[10px] font-bold text-on-surface uppercase shrink-0">
                          {log.userId === "system" ? "SYS" : (log.userId ? log.userId.substring(0, 2) : "USR")}
                        </div>
                        <span className="text-[13px] text-on-surface-variant whitespace-nowrap">
                          {log.userId === "system" ? "Automated System" : (log.userId ? log.userId.substring(0, 8) + "..." : "Unknown User")}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                         {log.deviceId && log.deviceId !== "none" ? (
                           <>
                             <MonitorSmartphone className="w-4 h-4 text-outline" />
                             <span className="text-[13px] font-['JetBrains_Mono',monospace] text-primary-fixed group-hover:underline">{log.deviceId.substring(0, 8)}</span>
                           </>
                         ) : (
                           <span className="text-[13px] text-outline-variant italic">N/A</span>
                         )}
                      </div>
                    </td>
                  </tr>
                ))}
                {!loading && logs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-outline-variant italic">Belum ada aktivitas tercatat.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination Footer */}
          <div className="p-4 border-t border-[#313949] bg-[#16202e] flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-[14px] text-on-surface-variant">
              Menampilkan <span className="font-medium text-white">1–{Math.min(50, logs.length)}</span> dari <span className="font-medium text-white">{logs.length}</span> log
            </div>
            <div className="flex items-center gap-2">
              <button className="w-8 h-8 flex items-center justify-center rounded border border-outline-variant/50 hover:bg-surface-bright hover:text-white transition-colors disabled:opacity-50" disabled>
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button className="w-8 h-8 flex items-center justify-center rounded border border-outline-variant/50 bg-surface-bright text-white">1</button>
              <button className="w-8 h-8 flex items-center justify-center rounded border border-outline-variant/50 hover:bg-surface-bright hover:text-white transition-colors disabled:opacity-50">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Panel Detail (Right Drawer) */}
        <AnimatePresence>
          {selectedLog && (
            <>
              {/* Overlay Background */}
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }} 
                onClick={() => setSelectedLog(null)}
                className="fixed inset-0 bg-[#0a1422]/60 backdrop-blur-sm z-40"
              />
              
              {/* Drawer Container */}
              <motion.div 
                initial={{ x: "100%" }} 
                animate={{ x: 0 }} 
                exit={{ x: "100%" }} 
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="fixed top-0 right-0 h-full w-full sm:w-[480px] bg-[#16202e] shadow-[-10px_0_40px_rgba(0,0,0,0.5)] z-50 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]"
              >
                
                {/* Header Drawer */}
                <div className="p-6 border-b border-outline-variant/50 bg-[#121c2a] flex justify-between items-center shrink-0 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary-fixed/5 rounded-full blur-3xl"></div>
                  <div>
                    <h2 className="font-['DM_Serif_Display',serif] text-[24px] text-white mb-1 relative z-10">Rincian Aktivitas</h2>
                    <p className="text-[13px] text-on-surface-variant font-['JetBrains_Mono',monospace] relative z-10">
                      ID: {selectedLog.id}
                    </p>
                  </div>
                  <button 
                    onClick={() => setSelectedLog(null)}
                    className="p-2 rounded-full hover:bg-[#313949] text-outline-variant hover:text-white transition-colors relative z-10"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>

                {/* Content Drawer Scrollable */}
                <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar bg-[#16202e]">
                  
                  {/* Info Aktor & Waktu */}
                  <section className="bg-[#121c2a] rounded-xl border border-outline-variant/30 p-5 shadow-sm">
                    <div className="flex items-start gap-4 mb-5 border-b border-outline-variant/30 pb-5">
                      <div className="w-12 h-12 rounded-full bg-surface-bright flex items-center justify-center shrink-0">
                        {logActor?.role === "Admin" ? <ShieldCheck className="w-6 h-6 text-[#abd556]" /> : <UserIcon className="w-6 h-6 text-outline" />}
                      </div>
                      <div>
                        <p className="text-[11px] font-bold text-outline uppercase tracking-wider mb-1">Dilakukan Oleh</p>
                        <p className="text-[16px] font-bold text-white leading-tight">
                          {logActor?.fullName || (selectedLog.userId === "system" ? "Sistem Otomatis (Cron)" : "Pengguna Tidak Diketahui")}
                        </p>
                        <p className="text-[13px] text-on-surface-variant font-['JetBrains_Mono',monospace] mt-1">
                          {logActor?.email || selectedLog.userId}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-outline uppercase tracking-wider mb-1">Waktu Kejadian (Timestamp)</p>
                      <p className="text-[15px] font-['JetBrains_Mono',monospace] text-white">
                        {/* Aman dari error React Object Rendering */}
                        {formatDrawerDate(selectedLog.createdAt)}
                      </p>
                    </div>
                  </section>

                  {/* Keterangan & Payload */}
                  <section>
                    <h3 className="text-[12px] font-bold text-outline uppercase tracking-[0.05em] mb-4">Payload & Keterangan</h3>
                    <div className="bg-[#050e1c] border border-outline-variant/30 rounded-lg p-5">
                      <p className="text-[15px] text-primary-fixed font-medium leading-relaxed mb-6">
                        {selectedLog.note || "Tidak ada keterangan tambahan."}
                      </p>
                      
                      {/* Telemetry Sensor Snippet */}
                      <div className="bg-[#121c2a] rounded p-4 font-['JetBrains_Mono',monospace] text-[13px] text-on-surface-variant border border-outline-variant/20">
                        <div className="flex justify-between mb-2 pb-2 border-b border-outline-variant/20">
                          <span>"pH_saat_ini":</span>
                          <span className="text-[#abd556]">{selectedLog.currentPh || "-"}</span>
                        </div>
                        <div className="flex justify-between mb-2 pb-2 border-b border-outline-variant/20">
                          <span>"TDS_saat_ini":</span>
                          <span className="text-[#ffb955]">{selectedLog.currentTds || "-"} ppm</span>
                        </div>
                        <div className="flex justify-between mb-2 pb-2 border-b border-outline-variant/20">
                          <span>"Suhu_saat_ini":</span>
                          <span className="text-[#97f3e2]">{selectedLog.currentTemp || "-"} °C</span>
                        </div>
                        <div className="flex justify-between">
                          <span>"Konteks_Device":</span>
                          <span className="text-white">"{selectedLog.deviceId}"</span>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Related Resources */}
                  <section>
                    <h3 className="text-[12px] font-bold text-outline uppercase tracking-[0.05em] mb-4">Resource Terkait</h3>
                    <div className="flex flex-col gap-3">
                      <button 
                        onClick={() => {
                          if (selectedLog.deviceId && selectedLog.deviceId !== "none") {
                            window.location.href = `/devices/${selectedLog.deviceId}`;
                          } else {
                            alert("Aktivitas ini bukan event spesifik untuk satu perangkat keras.");
                          }
                        }}
                        className="flex justify-between items-center group w-full bg-transparent p-2 rounded hover:bg-[#2c3545] transition-colors"
                      >
                        <div className="flex items-center space-x-3 text-white group-hover:text-[#97f3e2] transition-colors">
                          <div className="w-8 h-8 rounded bg-[#121c2a] border border-outline-variant/50 flex items-center justify-center">
                            <MonitorSmartphone className="w-4 h-4" />
                          </div>
                          <span className="font-medium text-[14px]">
                            {selectedLog.deviceId && selectedLog.deviceId !== "none" ? `Perangkat ${selectedLog.deviceId.substring(0,8)}` : "Sistem Global"}
                          </span>
                        </div>
                        <div className="flex items-center text-[#97f3e2] text-[13px] opacity-0 group-hover:opacity-100 transition-opacity">
                          Lihat <ExternalLink className="w-4 h-4 ml-1" />
                        </div>
                      </button>
                    </div>
                  </section>
                </div>

                {/* Drawer Footer Actions */}
                <div className="p-6 border-t border-outline-variant/30 bg-[#121c2a] shrink-0">
                  <button 
                    onClick={() => alert(`Mengekspor JSON Log ID: ${selectedLog.id}`)}
                    className="w-full py-2.5 border border-outline-variant rounded-lg text-on-surface-variant hover:text-white hover:border-white transition-colors font-medium flex justify-center items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    Unduh Raw JSON
                  </button>
                </div>

              </motion.div>
            </>
          )}
        </AnimatePresence>

      </div>
    </AppShell>
  );
}