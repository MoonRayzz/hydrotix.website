"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { 
  Send, 
  Users,
  Loader2,
  ChevronDown,
  Bell
} from "lucide-react";
import { 
  subscribeToNotifications, 
  sendNotification, 
  BroadcastNotification,
  subscribeToUsers,
  User
} from "@/lib/firestore-service";

export default function NotificationsPage() {
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [notifications, setNotifications] = useState<BroadcastNotification[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  
  // Form Input State
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [target, setTarget] = useState("Semua Pengguna");
  const [priority, setPriority] = useState<"Low" | "Warning" | "Critical">("Low");

  useEffect(() => {
    // Berlangganan ke data notifikasi
    const unsubNotif = subscribeToNotifications((data) => {
      setNotifications(data);
      setLoading(false);
    });

    // Berlangganan ke data pengguna untuk menghitung target akurat
    const unsubUsers = subscribeToUsers((data) => {
      setUsers(data);
    });

    return () => {
      unsubNotif();
      unsubUsers();
    };
  }, []);

  // Fungsi pengiriman data valid ke database Firestore asli
  const dispatchBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) {
      alert("Judul dan konten notifikasi wajib diisi!");
      return;
    }
    
    setSending(true);
    try {
      // Pemetaan Tipe Warna
      let notifType: "success" | "warning" | "error" = "success";
      if (priority === "Warning") notifType = "warning";
      if (priority === "Critical") notifType = "error";

      // Kalkulasi Jumlah Target Real dari Database
      let targetCount = users.length;
      if (target === "Hanya Operator") {
        targetCount = users.filter(u => u.role === "User").length;
      }

      await sendNotification({
        title,
        message,
        type: notifType,
        reach: target,
        priority,
        targetCount: targetCount, // Disimpan ke DB
        readCount: 0              // Awal kirim, 0 yang membaca
      });

      setTitle("");
      setMessage("");
      alert("Pesan broadcast berhasil dikirim dan disimpan ke Firestore!");
    } catch (err) {
      console.error(err);
      alert("Gagal memproses pengiriman notifikasi.");
    } finally {
      setSending(false);
    }
  };

  // Helper pemformatan tanggal waktu ala timeline 
  const formatTimelineDate = (timestamp: any) => {
    if (!timestamp) return "Baru saja";
    const date = timestamp.toDate?.() ? timestamp.toDate() : new Date(timestamp);
    
    const day = date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
    const time = date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    return `${day} · ${time}`;
  };

  return (
    <AppShell>
      <div className="flex-1 flex flex-col min-h-screen relative font-['Plus_Jakarta_Sans',sans-serif] text-on-surface pb-12">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="font-['DM_Serif_Display',serif] text-[32px] text-white leading-tight mb-2">Broadcast Notification</h1>
            <p className="text-on-surface-variant text-[16px]">Kirim pengumuman sistem, info pemeliharaan, atau alert kritis ke aplikasi mobile pengguna.</p>
          </div>
        </div>

        {/* Layout Grid 2 Kolom Persis Desain Stitch */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Kolom Kiri: Form Input (Col: 5) */}
          <div className="lg:col-span-5 bg-[#16202e] rounded-xl border border-[#313949] p-6 shadow-xl relative">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-white opacity-5"></div>
            
            <h2 className="font-['DM_Serif_Display',serif] text-[22px] text-white mb-6">Buat Broadcast Baru</h2>
            
            <form onSubmit={dispatchBroadcast} className="space-y-6">
              {/* Input Judul */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Judul Notifikasi</label>
                <input 
                  type="text" 
                  placeholder="Contoh: Pemeliharaan Server Cloud Terjadwal" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#050e1c] border border-[#313949] rounded-lg px-4 py-2.5 text-white placeholder:text-outline-variant focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed outline-none transition-all text-[14px]" 
                />
              </div>

              {/* Input Konten Pesan */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Isi Pesan / Konten</label>
                <textarea 
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4} 
                  placeholder="Tulis rincian pesan pengumuman atau instruksi tindakan di sini..." 
                  className="w-full bg-[#050e1c] border border-[#313949] rounded-lg px-4 py-3 text-white placeholder:text-outline-variant focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed outline-none transition-all text-[14px] resize-none" 
                />
              </div>

              {/* Dropdown Target Penerima */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Target Penerima</label>
                <div className="relative">
                  <select 
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    className="w-full bg-[#050e1c] border border-[#313949] rounded-lg px-4 py-2.5 text-white focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed outline-none transition-all text-[14px] appearance-none cursor-pointer"
                  >
                    <option value="Semua Pengguna">Semua Pengguna ({users.length} akun)</option>
                    <option value="Hanya Operator">Hanya Operator Kebun</option>
                  </select>
                  <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-outline">
                    <ChevronDown className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Pilihan Prioritas Pengiriman */}
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Tingkat Prioritas</label>
                <div className="grid grid-cols-3 gap-3 font-medium text-[13px]">
                  {[
                    { id: "Low", label: "Rendah", border: "peer-checked:border-primary-fixed peer-checked:text-primary-fixed" },
                    { id: "Warning", label: "Sedang", border: "peer-checked:border-[#ffb955] peer-checked:text-[#ffb955]" },
                    { id: "Critical", label: "Kritis", border: "peer-checked:border-error peer-checked:text-error" },
                  ].map((p) => (
                    <label key={p.id} className="relative flex items-center justify-center p-2.5 bg-[#050e1c] border border-[#313949] rounded-lg cursor-pointer transition-colors group">
                      <input 
                        type="radio" 
                        name="priority" 
                        value={p.id} 
                        checked={priority === p.id}
                        onChange={() => setPriority(p.id as any)}
                        className="sr-only peer" 
                      />
                      <div className={`absolute inset-0 rounded-lg border border-transparent transition-all ${p.border}`}></div>
                      <span className="relative z-10 text-on-surface-variant group-hover:text-white transition-colors">{p.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Submit Action Button */}
              <div className="pt-2">
                <button 
                  type="submit" 
                  disabled={sending}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#97f3e2] text-[#00201b] rounded-lg font-bold text-[12px] tracking-[0.05em] uppercase hover:bg-[#7bd7c6] transition-colors shadow-[0_4px_12px_rgba(151,244,226,0.2)] disabled:opacity-70"
                >
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {sending ? "Memproses Broadcast..." : "Kirim Pengumuman"}
                </button>
              </div>
            </form>
          </div>

          {/* Kolom Kanan: Timeline Riwayat (Col: 7) */}
          <div className="lg:col-span-7 flex flex-col">
            <h3 className="font-bold text-[12px] tracking-[0.05em] text-outline uppercase mb-6">Log Pengiriman Aktivitas</h3>
            
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center space-y-4">
                <Loader2 className="w-8 h-8 text-primary-fixed animate-spin" />
                <p className="text-on-surface-variant text-sm">Menyelaraskan log telemetri pesan...</p>
              </div>
            ) : (
              // Desain Timeline Vertikal Mengikuti Desain HTML Stitch
              <div className="relative border-l-2 border-[#2D3F52] ml-2 pl-6 space-y-6">
                {notifications.map((notif) => {
                  let dotColor = "bg-[#abd556] border-[#1e2d3d]"; // Low
                  if (notif.priority === "Warning") dotColor = "bg-[#ffb955] border-[#1e2d3d]";
                  if (notif.priority === "Critical") dotColor = "bg-error border-[#1e2d3d] shadow-[0_0_8px_#ffb4ab]";

                  // Kalkulasi Open Rate dari Database Firestore (Bukan Dummy)
                  const totalTarget = notif.targetCount || 1;
                  const totalRead = notif.readCount || 0;
                  const openRate = Math.round((totalRead / totalTarget) * 100);

                  return (
                    <div key={notif.id} className="relative group">
                      {/* Indicator Dot Lini Masa */}
                      <span className={`absolute -left-[31.5px] top-1.5 w-3.5 h-3.5 rounded-full border-2 ${dotColor} transition-transform group-hover:scale-110`}></span>
                      
                      <div className="bg-surface/30 border border-outline-variant/10 rounded-xl p-5 relative overflow-hidden transition-all group-hover:border-outline-variant/50 shadow-sm opacity-90 group-hover:opacity-100 bg-[#16202e]">
                        
                        <div className="font-['JetBrains_Mono',monospace] text-[12px] text-on-surface-variant/80 mb-1 font-medium">
                          {formatTimelineDate(notif.createdAt)}
                        </div>

                        <h4 className="font-['Plus_Jakarta_Sans',sans-serif] font-bold text-[16px] text-white mb-2 flex items-center gap-2 group-hover:text-primary-fixed transition-colors">
                          {notif.priority === "Critical" && <span className="opacity-80">🚨</span>}
                          {notif.priority === "Warning" && <span className="opacity-80">⚠️</span>}
                          {notif.title}
                        </h4>
                        
                        <p className="text-[14px] text-on-surface-variant leading-relaxed font-['Plus_Jakarta_Sans',sans-serif]">
                          {notif.message}
                        </p>

                        {/* Footer UI - Target Pengguna & Progress Bar Open Rate (DATA ASLI) */}
                        <div className="flex justify-between items-center mt-4 pt-3 border-t border-outline-variant/20">
                          <div className="flex items-center gap-2 text-[12px] text-on-surface-variant">
                            <Users className="w-4 h-4" />
                            {totalTarget} pengguna
                          </div>
                          
                          <div className="flex items-center gap-2 w-32">
                            <span className="text-[12px] text-[#abd556] font-medium">{openRate}% open</span>
                            <div className="h-1.5 flex-1 bg-[#2c3545] rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-[#abd556] transition-all duration-1000" 
                                style={{ width: `${openRate}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>
                  );
                })}

                {notifications.length === 0 && (
                  <div className="relative">
                    <span className="absolute -left-[31.5px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#2D3F52] border-2 border-[#1E2D3D]"></span>
                    <div className="bg-[#16202e]/30 border border-dashed border-[#313949] rounded-xl p-8 text-center text-outline-variant italic flex flex-col items-center">
                      <Bell className="w-8 h-8 opacity-20 mb-3" />
                      Belum ada pesan siaran/broadcast yang terkirim dari panel admin ini.
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>
    </AppShell>
  );
}