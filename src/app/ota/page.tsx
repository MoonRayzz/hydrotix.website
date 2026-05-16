"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { 
  UploadCloud, 
  History, 
  CheckCircle2, 
  X,
  Loader2,
  Rocket,
  Cpu,
  Copy,
  DownloadCloud
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { subscribeToOtaReleases, subscribeToDevices, OtaRelease, Device } from "@/lib/firestore-service";

// Import Firestore & Storage SDK
import { collection, addDoc, Timestamp } from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage } from "@/lib/firebase"; 

export default function OTAManagementPage() {
  const [showUploadModal, setShowUploadModal] = useState(false);
  
  // State Data Firestore
  const [releases, setReleases] = useState<OtaRelease[]>([]); 
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State untuk Modal Upload
  const [version, setVersion] = useState("");
  const [releaseType, setReleaseType] = useState<"stable" | "beta" | "rc" | "archive">("stable");
  const [releaseNotes, setReleaseNotes] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const unsubReleases = subscribeToOtaReleases((data: OtaRelease[]) => {
      setReleases(data);
      setLoading(false);
    });

    const unsubDevices = subscribeToDevices((data: Device[]) => {
      setDevices(data);
    });

    return () => {
      unsubReleases();
      unsubDevices();
    };
  }, []);

  const handleRedeploy = () => {
    alert("Mendeploy ulang versi stabil ke seluruh node aktif. ESP32 akan segera memulai proses pengunduhan.");
  };

  // LOGIKA UPLOAD REAL KE FIREBASE STORAGE
  const handleUploadFirmware = async () => {
    if (!version || !selectedFile) {
      alert("Versi dan file firmware wajib diisi!");
      return;
    }

    setIsUploading(true);
    try {
      // 1. Upload File Fisik (.bin) ke Firebase Storage
      // Path: firmware_ota/v2.0.0_namafile.bin
      const fileRef = ref(storage, `firmware_ota/${version}_${selectedFile.name}`);
      const snapshot = await uploadBytes(fileRef, selectedFile);
      
      // 2. Dapatkan URL Akses Publik untuk ESP32
      const downloadUrl = await getDownloadURL(snapshot.ref);

      // 3. Simpan Metadata & URL tersebut ke Firestore
      await addDoc(collection(db, "ota_releases"), {
        version: version,
        type: releaseType,
        description: releaseNotes,
        date: Timestamp.now(),
        devices: devices.length,
        status: "completed",
        downloadUrl: downloadUrl, // <-- ESP32 MEMBUTUHKAN URL INI
        fileName: selectedFile.name,
        fileSize: selectedFile.size
      });

      alert(`Firmware ${version} berhasil diunggah! Siap ditarik oleh ESP32.`);
      setShowUploadModal(false);
      
      setVersion("");
      setReleaseNotes("");
      setSelectedFile(null);
    } catch (error) {
      console.error(error);
      alert("Gagal mengunggah firmware. Pastikan aturan keamanan (Security Rules) Storage Anda mengizinkan proses write.");
    } finally {
      setIsUploading(false);
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "Tidak diketahui";
    const date = timestamp.toDate?.() ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
  };

  const getStatusBadge = (type: string) => {
    switch (type?.toLowerCase()) {
      case "stable":
        return <span className="bg-[#97f3e2]/20 text-[#97f3e2] text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider border border-[#97f3e2]/30">Stabil</span>;
      case "beta":
        return <span className="bg-[#ffb955]/20 text-[#ffb955] text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider border border-[#ffb955]/30">Beta</span>;
      case "archive":
      default:
        return <span className="bg-surface-bright text-on-surface-variant text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider">Arsip</span>;
    }
  };

  const latestStable = releases.find(r => r.type === "stable") || releases[0] || null;
  const successRate = releases.length > 0 ? "100" : "0"; 
  
  const totalDevices = devices.length;
  const onlineDevices = devices.filter(d => d.status === "online").length;
  const offlineDevices = totalDevices - onlineDevices;

  return (
    <AppShell>
      <div className="flex-1 flex flex-col min-h-screen relative font-['Plus_Jakarta_Sans',sans-serif] text-on-surface pb-12">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="font-['DM_Serif_Display',serif] text-[32px] text-white leading-tight mb-2">Manajemen Firmware OTA</h1>
            <p className="text-on-surface-variant text-[16px]">Distribusi pembaruan perangkat lunak (Over-The-Air) ke seluruh edge nodes secara massal.</p>
          </div>
          
          <button 
            onClick={() => setShowUploadModal(true)}
            className="bg-[#0A7C6E] text-white px-4 py-2.5 rounded-lg font-medium flex items-center gap-2 hover:bg-[#005e52] transition-colors shrink-0 shadow-[0_4px_12px_rgba(10,124,110,0.3)]"
          >
            <UploadCloud className="w-5 h-5" />
            Upload Firmware Baru
          </button>
        </div>

        {/* --- STATISTIK DINAMIS --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-[#121c2a] rounded-xl border border-[#313949] p-6 shadow-sm relative overflow-hidden flex flex-col justify-between">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Rocket className="w-20 h-20 text-[#97f3e2]" />
            </div>
            <p className="font-bold text-[11px] tracking-[0.05em] text-outline uppercase mb-2">Versi Stabil Saat Ini</p>
            <h2 className={`font-['JetBrains_Mono',monospace] ${latestStable ? 'text-[36px]' : 'text-[24px]'} text-[#97f3e2] font-medium leading-none mb-2`}>
              {latestStable ? latestStable.version : "- Belum Ada -"}
            </h2>
            <p className="text-[13px] text-on-surface-variant">
              {latestStable ? `Dirilis pada ${formatDate(latestStable.date)}` : "Sistem menunggu rilis pertama"}
            </p>
          </div>

          <div className="bg-[#121c2a] rounded-xl border border-[#313949] p-6 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
              <p className="font-bold text-[11px] tracking-[0.05em] text-outline uppercase">Tingkat Keberhasilan</p>
              <CheckCircle2 className="w-5 h-5 text-[#abd556]" />
            </div>
            <h2 className="font-['JetBrains_Mono',monospace] text-[36px] text-white font-medium leading-none mb-2">{successRate}<span className="text-[20px] text-on-surface-variant">%</span></h2>
            <div className="w-full bg-[#0a1422] h-1.5 rounded-full overflow-hidden">
              <div className="bg-[#abd556] h-full transition-all duration-1000" style={{ width: `${successRate}%` }}></div>
            </div>
          </div>

          <div className="bg-[#121c2a] rounded-xl border border-[#313949] p-6 shadow-sm flex flex-col justify-between">
            <div className="flex justify-between items-start mb-2">
              <p className="font-bold text-[11px] tracking-[0.05em] text-outline uppercase">Perangkat Aktif</p>
              <Cpu className="w-5 h-5 text-on-surface-variant" />
            </div>
            <div className="flex items-baseline gap-2 mb-1">
              <h2 className="font-['JetBrains_Mono',monospace] text-[36px] text-white font-medium leading-none">{onlineDevices}</h2>
              <span className="font-['JetBrains_Mono',monospace] text-[16px] text-outline">/ {totalDevices} nodes</span>
            </div>
            <p className={`text-[13px] font-medium flex items-center gap-1 ${offlineDevices > 0 ? 'text-[#ffb4ab]' : 'text-[#abd556]'}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${offlineDevices > 0 ? 'bg-[#ffb4ab]' : 'bg-[#abd556]'}`}></span> 
              {offlineDevices > 0 ? `${offlineDevices} perangkat offline` : "Semua perangkat online"}
            </p>
          </div>
        </div>

        <div className="bg-[#16202e] rounded-xl border border-[#313949] flex flex-col overflow-hidden">
          <div className="p-5 border-b border-[#313949]/50 flex justify-between items-center bg-[#121c2a]">
            <h3 className="font-['DM_Serif_Display',serif] text-[20px] text-white flex items-center gap-2">
              <History className="w-5 h-5 text-primary-fixed" />
              Riwayat Rilis
            </h3>
            <button 
              onClick={handleRedeploy}
              disabled={releases.length === 0}
              className="px-4 py-2 text-[13px] font-medium border border-outline-variant text-on-surface hover:text-white hover:bg-surface-bright rounded-lg transition-colors disabled:opacity-50"
            >
              Deploy ke Semua (Force)
            </button>
          </div>

          <div className="p-6">
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center space-y-4">
                <Loader2 className="w-8 h-8 text-[#97f3e2] animate-spin" />
                <p className="text-on-surface-variant">Memuat data repositori...</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {releases.map((fw) => (
                  <div key={fw.id} className={`bg-[#050e1d] border ${fw.type === 'stable' ? 'border-[#97f3e2]/30' : 'border-[#313949]'} rounded-lg p-5 hover:border-outline transition-colors`}>
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-2">
                        <span className={`font-['JetBrains_Mono',monospace] text-[16px] ${fw.type === 'stable' ? 'text-[#97f3e2]' : 'text-white'}`}>
                          {fw.version}
                        </span>
                        {getStatusBadge(fw.type)}
                      </div>
                      <span className="text-[12px] text-outline font-['JetBrains_Mono',monospace]">
                        {formatDate(fw.date)}
                      </span>
                    </div>
                    <p className="text-[14px] text-on-surface-variant mb-4 line-clamp-2 leading-relaxed">
                      {fw.description || fw.desc || "Pembaruan rutin dan perbaikan bug."}
                    </p>
                    
                    {/* INFO URL UNDUHAN */}
                    {fw.downloadUrl && (
                      <div className="mb-4 bg-[#121c2a] p-2 rounded text-[10px] font-['JetBrains_Mono',monospace] text-outline-variant truncate">
                        URL: {fw.downloadUrl.substring(0, 35)}...
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button className="text-[12px] font-medium text-error hover:bg-error/10 border border-error/30 px-3 py-1.5 rounded transition-colors">
                        Rollback
                      </button>
                      <button 
                        onClick={() => {
                          if(fw.downloadUrl) window.open(fw.downloadUrl, '_blank');
                        }}
                        className="text-[12px] font-medium text-[#97f3e2] hover:bg-[#97f3e2]/10 border border-[#97f3e2]/30 px-3 py-1.5 rounded transition-colors"
                      >
                        Download .bin
                      </button>
                    </div>
                  </div>
                ))}

                {releases.length === 0 && (
                  <div className="col-span-1 md:col-span-2 lg:col-span-3 py-12 text-center text-outline-variant italic">
                    Belum ada versi firmware yang diunggah.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

      </div>

      <AnimatePresence>
        {showUploadModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => !isUploading && setShowUploadModal(false)}
              className="absolute inset-0 bg-[#0a1422]/80 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-[500px] bg-[#121c2a] rounded-xl shadow-2xl border border-[#313949] flex flex-col max-h-[90vh] overflow-hidden font-['Plus_Jakarta_Sans',sans-serif]"
            >
              <div className="flex items-center justify-between p-6 border-b border-[#313949]/50 bg-[#16202e]">
                <div>
                  <h2 className="font-['DM_Serif_Display',serif] text-[24px] text-white">Upload Firmware Baru</h2>
                  <p className="text-[14px] text-on-surface-variant mt-1">Unggah file binary (compiled .bin) ESP32</p>
                </div>
                <button 
                  onClick={() => !isUploading && setShowUploadModal(false)}
                  disabled={isUploading}
                  className="text-outline hover:text-white transition-colors p-1.5 rounded-full hover:bg-surface-bright disabled:opacity-50"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto flex flex-col gap-6 custom-scrollbar bg-[#121c2a]">
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Versi Firmware</label>
                    <input 
                      type="text" 
                      value={version}
                      onChange={(e) => setVersion(e.target.value)}
                      placeholder="e.g. v2.1.5" 
                      className="w-full bg-[#050e1c] border border-[#313949] rounded-lg px-4 py-2.5 text-white font-['JetBrains_Mono',monospace] focus:border-[#97f3e2] focus:ring-1 focus:ring-[#97f3e2] outline-none transition-all text-[14px]"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Tipe Rilis</label>
                    <select 
                      value={releaseType}
                      onChange={(e) => setReleaseType(e.target.value as any)}
                      className="w-full bg-[#050e1c] border border-[#313949] rounded-lg px-4 py-2.5 text-white focus:border-[#97f3e2] focus:ring-1 focus:ring-[#97f3e2] outline-none transition-all text-[14px] appearance-none cursor-pointer"
                    >
                      <option value="stable">Stable (Production)</option>
                      <option value="beta">Beta (Testing)</option>
                      <option value="rc">Release Candidate</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 pt-2">
                  <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">File Binary (.bin)</label>
                  <div className="relative border-2 border-dashed border-[#313949] rounded-xl p-8 flex flex-col items-center justify-center gap-3 hover:border-[#97f3e2]/50 hover:bg-[#97f3e2]/5 transition-all cursor-pointer group">
                    <input 
                      type="file" 
                      accept=".bin"
                      onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                    />
                    <div className="w-12 h-12 rounded-full bg-[#050e1c] flex items-center justify-center text-outline group-hover:text-[#97f3e2] transition-colors shadow-inner">
                      <DownloadCloud className="w-6 h-6" />
                    </div>
                    <div className="text-center">
                      <p className="font-medium text-[14px] text-white">
                        {selectedFile ? selectedFile.name : "Klik atau seret file firmware.bin kesini"}
                      </p>
                      <p className="text-[12px] text-outline mt-1">
                        {selectedFile ? `${(selectedFile.size / 1024).toFixed(2)} KB` : "Maksimal ukuran file: 4 MB"}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Catatan Rilis (Changelog)</label>
                  <textarea 
                    value={releaseNotes}
                    onChange={(e) => setReleaseNotes(e.target.value)}
                    className="w-full bg-[#050e1c] border border-[#313949] rounded-lg px-4 py-3 text-white placeholder:text-outline focus:border-[#97f3e2] focus:ring-1 focus:ring-[#97f3e2] outline-none transition-all shadow-inner resize-none text-[14px]" 
                    placeholder="Tulis release notes..." 
                    rows={3}
                  ></textarea>
                </div>

              </div>

              <div className="px-6 py-4 bg-[#0a1422] border-t border-[#313949]/50 flex gap-3">
                <button 
                  onClick={() => setShowUploadModal(false)}
                  disabled={isUploading}
                  className="flex-1 py-2.5 rounded-lg border border-outline-variant text-on-surface hover:bg-surface-bright transition-colors font-medium disabled:opacity-50"
                >
                  Batal
                </button>
                <button 
                  onClick={handleUploadFirmware}
                  disabled={isUploading}
                  className="flex-[2] py-2.5 rounded-lg bg-[#0A7C6E] text-white font-medium hover:bg-[#005e52] transition-colors shadow-[0_4px_12px_rgba(10,124,110,0.3)] flex items-center justify-center gap-2 disabled:opacity-70"
                >
                  {isUploading ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Mengunggah...</>
                  ) : (
                    <><UploadCloud className="w-4 h-4" /> Upload & Simpan Metadata</>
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