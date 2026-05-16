"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { 
  Search, 
  MoreVertical,
  Plus,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  List,
  LayoutGrid,
  X,
  ChevronDown,
  Send,
  Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { subscribeToUsers, User, createUser } from "@/lib/firestore-service";

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  
  // State untuk form tambah pengguna
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newFullName, setNewFullName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newRole, setNewRole] = useState<"Admin" | "User">("User");

  useEffect(() => {
    const unsub = subscribeToUsers((data) => {
      setUsers(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "-";
    const date = timestamp.toDate?.() ? timestamp.toDate() : new Date();
    return date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
  };

  const activeUsersCount = users.filter(u => u.isActive !== false).length; 
  const inactiveUsersCount = users.length - activeUsersCount;

  // Fungsi untuk menyimpan pengguna ke database (Bukan dummy lagi)
  const handleCreateUser = async () => {
    if (!newFullName || !newEmail) {
      alert("Nama lengkap dan Email wajib diisi!");
      return;
    }

    setIsSubmitting(true);
    try {
      await createUser({
        fullName: newFullName,
        email: newEmail,
        phone: newPhone,
        role: newRole,
        location: "Belum disetel", // Default
        deviceCount: 0,
        isActive: true
      });
      
      alert("Pengguna berhasil didaftarkan ke sistem!");
      setShowAddModal(false);
      
      // Reset form
      setNewFullName("");
      setNewEmail("");
      setNewPhone("");
      setNewRole("User");
    } catch (error) {
      console.error(error);
      alert("Gagal menambahkan pengguna. Periksa koneksi Firestore Anda.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppShell>
      <div className="flex-1 flex flex-col min-h-screen relative font-['Plus_Jakarta_Sans',sans-serif] text-on-surface">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="font-['DM_Serif_Display',serif] text-[30px] text-white leading-tight mb-2">Manajemen Pengguna</h1>
            <p className="text-on-surface-variant text-[16px]">
              {users.length} pengguna terdaftar · {activeUsersCount} aktif · {inactiveUsersCount} nonaktif
            </p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="bg-[#0A7C6E] text-white px-4 py-2.5 rounded-lg font-medium flex items-center gap-2 hover:bg-[#005e52] transition-colors shrink-0 shadow-[0_4px_12px_rgba(10,124,110,0.3)]"
          >
            <Plus className="w-5 h-5" />
            Tambah Pengguna Baru
          </button>
        </div>

        {/* Filter Bar */}
        <div 
          className="rounded-lg p-4 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between border-t border-white/10 shadow-lg backdrop-blur-md"
          style={{ background: 'linear-gradient(135deg, rgba(45, 63, 82, 0.4) 0%, rgba(45, 63, 82, 0.1) 100%)' }}
        >
          <div className="flex flex-col md:flex-row gap-4 w-full md:w-auto">
            <div className="flex items-center gap-2 text-on-surface-variant focus-within:ring-1 focus-within:ring-primary-fixed rounded-lg px-3 py-2 bg-surface-dim border border-outline-variant w-full md:w-[300px] transition-all">
              <Search className="w-5 h-5" />
              <input 
                className="bg-transparent border-none outline-none text-[16px] w-full placeholder:text-outline text-on-surface" 
                placeholder="Cari nama, email..." 
                type="text"
              />
            </div>
            <select className="bg-surface-dim border border-outline-variant text-on-surface rounded-lg px-3 py-2 focus:ring-1 focus:ring-primary-fixed outline-none appearance-none cursor-pointer">
              <option>Status: Semua</option>
              <option>Aktif</option>
              <option>Nonaktif</option>
            </select>
            <select className="bg-surface-dim border border-outline-variant text-on-surface rounded-lg px-3 py-2 focus:ring-1 focus:ring-primary-fixed outline-none appearance-none cursor-pointer">
              <option>Perangkat: Semua</option>
              <option>Terhubung</option>
              <option>Tidak Terhubung</option>
            </select>
            <select className="bg-surface-dim border border-outline-variant text-on-surface rounded-lg px-3 py-2 focus:ring-1 focus:ring-primary-fixed outline-none appearance-none cursor-pointer">
              <option>Bergabung: Terbaru</option>
              <option>Terlama</option>
            </select>
          </div>
          <div className="flex bg-surface-dim border border-outline-variant rounded-lg p-1 shrink-0 self-end md:self-auto">
            <button className="p-1.5 rounded bg-surface-variant text-primary-fixed shadow-sm">
              <List className="w-5 h-5" />
            </button>
            <button className="p-1.5 rounded text-outline hover:text-on-surface transition-colors">
              <LayoutGrid className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-[#17202F] rounded-xl border border-outline-variant/50 overflow-hidden shadow-xl relative">
          <div className="absolute top-0 left-0 w-full h-[1px] bg-white opacity-10"></div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[800px]">
              <thead className="bg-[#121c2a]/80 border-b border-outline-variant">
                <tr>
                  <th className="p-4 w-12">
                    <input type="checkbox" className="rounded border-outline-variant bg-surface-dim focus:ring-primary-fixed text-primary-container cursor-pointer" />
                  </th>
                  <th className="p-4 font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">PENGGUNA</th>
                  <th className="p-4 font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">EMAIL</th>
                  <th className="p-4 font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">NO. HP</th>
                  <th className="p-4 font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">PERANGKAT</th>
                  <th className="p-4 font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">STATUS</th>
                  <th className="p-4 font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">BERGABUNG</th>
                  <th className="p-4 font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase text-right">AKSI</th>
                </tr>
              </thead>
              <tbody className="font-['JetBrains_Mono',monospace] text-[14px] text-on-surface divide-y divide-outline-variant/30">
                
                {users.map((user, index) => {
                  const initials = user.fullName.substring(0, 2).toUpperCase();
                  const isInactive = user.isActive === false; 
                  const bgColorClass = index % 3 === 0 ? 'bg-primary-container text-on-primary-container' : (index % 2 === 0 ? 'bg-secondary-container text-[#1f2e00]' : 'bg-tertiary-container text-[#744a00]');

                  return (
                    <tr 
                      key={user.id} 
                      className={`hover:bg-[#2c3545]/40 transition-colors group cursor-pointer ${isInactive ? 'opacity-60' : ''}`}
                      onClick={() => window.location.href = `/users/${user.id}`}
                    >
                      <td className="p-4" onClick={(e) => e.stopPropagation()}>
                        <input type="checkbox" className="rounded border-outline-variant bg-surface-dim focus:ring-primary-fixed text-primary-container cursor-pointer" />
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg shrink-0 ${isInactive ? 'bg-surface-bright text-on-surface-variant' : bgColorClass}`}>
                            {initials}
                          </div>
                          <div>
                            <div className="font-['Plus_Jakarta_Sans',sans-serif] font-medium text-white">{user.fullName}</div>
                            {user.role === "Admin" && !isInactive && (
                              <div className="text-[12px] text-tertiary-fixed-dim flex items-center gap-1 mt-1">
                                <AlertTriangle className="w-3.5 h-3.5" /> Super Admin
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-on-surface-variant">{user.email}</td>
                      <td className="p-4 text-on-surface-variant">{user.phone || "-"}</td>
                      <td className="p-4">
                         {user.deviceCount ? (
                            <span className="text-primary-fixed hover:underline">Terhubung ({user.deviceCount})</span>
                         ) : (
                            <span className="text-outline-variant">-</span>
                         )}
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[12px] font-medium font-['Plus_Jakarta_Sans',sans-serif] ${
                          isInactive 
                          ? 'bg-error-container/20 text-error border-error/30' 
                          : 'bg-[#779d23]/20 text-[#abd556] border-[#abd556]/30'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${isInactive ? 'bg-error' : 'bg-[#abd556]'}`}></span>
                          {isInactive ? 'Nonaktif' : 'Aktif'}
                        </span>
                      </td>
                      <td className="p-4 text-on-surface-variant">{formatDate(user.createdAt)}</td>
                      <td className="p-4 text-right">
                        <button 
                          onClick={(e) => { e.stopPropagation(); alert(`Opsi aksi untuk ${user.fullName}`); }}
                          className="p-2 rounded-lg text-outline hover:text-white hover:bg-surface-variant transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                        >
                          <MoreVertical className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                
                {users.length === 0 && !loading && (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-outline-variant italic font-['Plus_Jakarta_Sans',sans-serif]">
                      Tidak ada pengguna yang ditemukan.
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Modal Tambah Pengguna Baru */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isSubmitting && setShowAddModal(false)}
              className="absolute inset-0 bg-[#0a1422]/80 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-[520px] bg-[#121c2a] rounded-xl shadow-2xl border-t border-[#313949] flex flex-col max-h-[90vh] overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]"
              style={{ background: 'radial-gradient(circle at top left, rgba(151, 244, 226, 0.05) 0%, transparent 40%), #121c2a' }}
            >
              <div className="flex items-center justify-between p-6 border-b border-[#313949]/50">
                <h2 className="font-['DM_Serif_Display',serif] text-[24px] text-white">Tambah Pengguna Baru</h2>
                <button 
                  disabled={isSubmitting}
                  onClick={() => setShowAddModal(false)}
                  className="text-outline hover:text-white transition-colors p-1 rounded-full hover:bg-surface-variant disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto flex flex-col gap-8 custom-scrollbar">
                <div className="flex flex-col gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">Nama Lengkap</label>
                    <input 
                      type="text" 
                      value={newFullName}
                      onChange={(e) => setNewFullName(e.target.value)}
                      placeholder="Nama lengkap pengguna" 
                      className="w-full bg-[#050e1c] border border-[#313949] rounded-lg px-4 py-2.5 text-white placeholder:text-outline-variant focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed focus:outline-none transition-all text-[16px]"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">Email</label>
                    <input 
                      type="email" 
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                      placeholder="email@domain.com" 
                      className="w-full bg-[#050e1c] border border-[#313949] rounded-lg px-4 py-2.5 text-white placeholder:text-outline-variant focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed focus:outline-none transition-all text-[16px]"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">No. HP (Opsional)</label>
                    <input 
                      type="tel" 
                      value={newPhone}
                      onChange={(e) => setNewPhone(e.target.value)}
                      placeholder="+62812345678" 
                      className="w-full bg-[#050e1c] border border-[#313949] rounded-lg px-4 py-2.5 text-white placeholder:text-outline-variant focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed focus:outline-none transition-all text-[16px]"
                    />
                  </div>
                  
                  <div className="flex flex-col gap-1.5 mt-2">
                    <label className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">Role</label>
                    <div className="flex gap-6">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="radio" 
                          name="role" 
                          value="User" 
                          checked={newRole === "User"}
                          onChange={() => setNewRole("User")}
                          className="form-radio text-primary-container focus:ring-primary-container bg-[#050e1c] border-[#313949] h-4 w-4" 
                        />
                        <span className="text-[16px] text-white">Pengguna</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input 
                          type="radio" 
                          name="role" 
                          value="Admin" 
                          checked={newRole === "Admin"}
                          onChange={() => setNewRole("Admin")}
                          className="form-radio text-primary-container focus:ring-primary-container bg-[#050e1c] border-[#313949] h-4 w-4" 
                        />
                        <span className="text-[16px] text-white">Admin</span>
                      </label>
                    </div>
                  </div>
                </div>

              </div>

              <div className="p-6 border-t border-[#313949]/50 bg-[#17202F] flex justify-between items-center">
                <button 
                  disabled={isSubmitting}
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 rounded-lg border border-primary-fixed text-primary-fixed font-medium hover:bg-primary-fixed/10 transition-colors disabled:opacity-50"
                >
                  Batalkan
                </button>
                <button 
                  disabled={isSubmitting}
                  onClick={handleCreateUser}
                  className="px-5 py-2.5 rounded-lg bg-[#0A7C6E] text-white font-medium hover:bg-[#005e52] transition-colors flex items-center gap-2 shadow-[0_4px_12px_rgba(10,124,110,0.3)] disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...</>
                  ) : (
                    <><Send className="w-4 h-4" /> Buat Akun & Kirim Undangan</>
                  )}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}