"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Cpu,
  User as UserIcon,
  Settings,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Search,
  Loader2,
  Check,
  MapPin,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { subscribeToUsers, User, provisionDevice } from "@/lib/firestore-service";

const steps = [
  { id: 1, title: "Informasi", icon: Cpu },
  { id: 2, title: "Pengguna", icon: UserIcon },
  { id: 3, title: "Config", icon: Settings },
  { id: 4, title: "Aktivasi", icon: CheckCircle2 },
];

// ─── Validasi format MAC Address ─────────────────────────
function isValidMAC(mac: string): boolean {
  return /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/.test(mac);
}

export default function ProvisioningPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ── Step 1: Identitas Hardware ────────────────────────
  // Device ID: kosong, admin harus isi sendiri (biasanya dari label fisik ESP32)
  const [deviceId, setDeviceId] = useState("");
  // Hardware version: kosong, wajib dipilih
  const [hardwareVersion, setHardwareVersion] = useState("");
  const [macAddress, setMacAddress] = useState("");
  const [hasExtraPump, setHasExtraPump] = useState(false);
  const [hasLCD, setHasLCD] = useState(false);

  // ── Step 2: Pengguna ──────────────────────────────────
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [notifyUser, setNotifyUser] = useState(true);

  // ── Step 3: Config zona & setpoints ──────────────────
  // Semua kosong — admin wajib isi, tidak ada nilai default
  const [zoneName, setZoneName] = useState("");
  const [phMin, setPhMin] = useState<string>("");
  const [phMax, setPhMax] = useState<string>("");
  const [tdsTarget, setTdsTarget] = useState<string>("");

  useEffect(() => {
    const unsub = subscribeToUsers((data) => setUsers(data));
    return () => unsub();
  }, []);

  const filteredUsers = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // ── Validasi per step sebelum lanjut ─────────────────
  function validateStep(): string | null {
    if (currentStep === 1) {
      if (!deviceId.trim()) return "Device ID wajib diisi.";
      if (!hardwareVersion) return "Pilih versi hardware terlebih dahulu.";
      if (!macAddress.trim()) return "MAC Address wajib diisi.";
      if (!isValidMAC(macAddress))
        return "Format MAC Address tidak valid. Contoh: AA:BB:CC:DD:EE:FF";
    }
    if (currentStep === 2) {
      if (!selectedUser) return "Pilih pengguna untuk perangkat ini.";
    }
    if (currentStep === 3) {
      if (!zoneName.trim()) return "Nama zona wajib diisi.";
      if (!phMin || !phMax || !tdsTarget)
        return "Semua nilai setpoint wajib diisi.";
      if (parseFloat(phMin) >= parseFloat(phMax))
        return "pH Min harus lebih kecil dari pH Max.";
    }
    return null;
  }

  const handleProvision = async () => {
    setIsSubmitting(true);
    try {
      await provisionDevice({
        id: deviceId.trim(),
        name: zoneName.trim(),
        ownerId: selectedUser!.id,
        model: hardwareVersion,
        macAddress: macAddress.toUpperCase(),
        location: selectedUser!.location || "—",
        hasExtraPump,
        hasLCD,
        // Setpoints disimpan di sub-koleksi config/setpoints oleh provisionDevice
        // Field opsional — kosong sampai device pertama kali connect
        firmwareVersion: null,
        signal: null,
        battery: null,
      });
      setCurrentStep(4);
    } catch (err) {
      console.error(err);
      alert("Gagal melakukan aktivasi perangkat. Silakan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextStep = () => {
    const err = validateStep();
    if (err) { alert(err); return; }
    if (currentStep === 3) { handleProvision(); return; }
    setCurrentStep((prev) => Math.min(prev + 1, 4));
  };

  const prevStep = () => setCurrentStep((prev) => Math.max(prev - 1, 1));

  // ── Config JSON untuk step 3 (pakai broker nyata dari sistem) ──
  const configJson = `{
  "deviceId":   "${deviceId || "<device_id>"}",
  "mqttBroker": "f09444b946fd4a51b72b11e2d900d11d.s1.eu.hivemq.cloud",
  "mqttPort":   8883,
  "mqttUser":   "admin_hydrotix",
  "ownerId":    "${selectedUser?.id || "<owner_id>"}",
  "zoneName":   "${zoneName || "<nama_zona>"}",
  "setpoints": {
    "pH":  { "min": ${phMin || 0}, "max": ${phMax || 0} },
    "tds": { "target": ${tdsTarget || 0} }
  }
}`;

  return (
    <AppShell>
      <div className="flex-1 flex flex-col items-center min-h-screen py-8 font-['Plus_Jakarta_Sans',sans-serif]">

        {/* Header */}
        <div className="w-full max-w-2xl mb-8 text-center">
          <h1 className="font-['DM_Serif_Display',serif] text-[32px] text-white">
            Setup Perangkat Baru
          </h1>
          <p className="text-on-surface-variant text-[16px]">
            Integrasikan ESP32 baru ke dalam jaringan cloud HydroSense
          </p>
        </div>

        {/* Stepper */}
        <div className="w-full max-w-2xl mb-12 relative">
          <div className="absolute top-1/2 left-0 w-full h-0.5 bg-outline-variant/30 -z-10 -translate-y-1/2" />
          <div
            className="absolute top-1/2 left-0 h-0.5 bg-primary -z-10 -translate-y-1/2 transition-all duration-500"
            style={{ width: `${((currentStep - 1) / 3) * 100}%` }}
          />
          <div className="flex justify-between">
            {steps.map((step) => {
              const isActive = currentStep === step.id;
              const isPassed = currentStep > step.id;
              return (
                <div key={step.id} className="flex flex-col items-center gap-2 bg-background px-2">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                      isActive
                        ? "border-primary bg-primary-container text-primary-fixed shadow-[0_0_15px_rgba(123,215,198,0.3)]"
                        : isPassed
                        ? "border-primary bg-primary text-on-primary"
                        : "border-outline-variant bg-surface-container text-outline"
                    }`}
                  >
                    {isPassed ? <Check className="w-5 h-5" /> : <step.icon className="w-5 h-5" />}
                  </div>
                  <span
                    className={`font-bold text-[10px] tracking-[0.05em] uppercase ${
                      isActive || isPassed ? "text-primary-fixed" : "text-outline"
                    }`}
                  >
                    {step.title}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Form Area */}
        <div className="w-full max-w-2xl bg-[#16202e] rounded-xl border border-outline-variant/50 shadow-xl overflow-hidden relative">
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background:
                "radial-gradient(circle at top left, rgba(151,244,226,0.03) 0%, transparent 60%)",
            }}
          />

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.3 }}
            >
              {/* ─── STEP 1: Identitas Hardware ─── */}
              {currentStep === 1 && (
                <div className="flex flex-col relative z-10">
                  <div className="p-8 border-b border-outline-variant/30">
                    <h2 className="font-['DM_Serif_Display',serif] text-[24px] text-white">
                      Langkah 1: Identitas Hardware
                    </h2>
                    <p className="text-on-surface-variant text-[13px] mt-1">
                      Isi sesuai label fisik yang tercetak pada board ESP32.
                    </p>
                  </div>
                  <div className="p-8 flex flex-col gap-6">

                    {/* Device ID — sekarang bisa diedit */}
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">
                        Device ID (Sistem) <span className="text-error">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: ESP32_001 atau MAC-based ID"
                        value={deviceId}
                        onChange={(e) => setDeviceId(e.target.value)}
                        className="w-full bg-[#0a1422] border border-[#313949] rounded-lg px-4 py-2.5 text-white font-['JetBrains_Mono',monospace] text-[15px] focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed outline-none"
                      />
                      <p className="text-[11px] text-outline-variant">
                        ID unik perangkat. Gunakan format konsisten, misal: <code className="text-outline">ESP32_001</code>
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Versi Hardware — wajib pilih, tidak ada default */}
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">
                          Versi Hardware <span className="text-error">*</span>
                        </label>
                        <select
                          value={hardwareVersion}
                          onChange={(e) => setHardwareVersion(e.target.value)}
                          className={`w-full bg-[#0a1422] border rounded-lg px-4 py-2.5 focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed outline-none appearance-none ${
                            hardwareVersion ? "text-white border-[#313949]" : "text-outline border-[#313949]"
                          }`}
                        >
                          <option value="" disabled>— Pilih versi hardware —</option>
                          <option value="v2_standard">HydroSense V2 (ESP32)</option>
                          <option value="v1_legacy">HydroSense V1 (Legacy)</option>
                          <option value="v3_pro">HydroSense Pro (ESP32-S3)</option>
                        </select>
                      </div>

                      {/* MAC Address */}
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">
                          MAC Address <span className="text-error">*</span>
                        </label>
                        <input
                          type="text"
                          placeholder="AA:BB:CC:DD:EE:FF"
                          value={macAddress}
                          onChange={(e) => setMacAddress(e.target.value)}
                          className="w-full bg-[#0a1422] border border-[#313949] rounded-lg px-4 py-2.5 text-white font-['JetBrains_Mono',monospace] focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed outline-none uppercase"
                        />
                        {macAddress && !isValidMAC(macAddress) && (
                          <p className="text-[11px] text-error">Format tidak valid</p>
                        )}
                      </div>
                    </div>

                    <hr className="border-outline-variant/30" />

                    <div className="flex flex-col gap-4">
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={hasExtraPump}
                          onChange={(e) => setHasExtraPump(e.target.checked)}
                          className="w-4 h-4 rounded border-[#313949] bg-[#0a1422] text-[#0A7C6E] focus:ring-[#0A7C6E]"
                        />
                        <span className="text-[14px] text-on-surface-variant group-hover:text-white transition-colors">
                          Modul Pompa Tambahan (A/B Mix) terhubung
                        </span>
                      </label>
                      <label className="flex items-center gap-3 cursor-pointer group">
                        <input
                          type="checkbox"
                          checked={hasLCD}
                          onChange={(e) => setHasLCD(e.target.checked)}
                          className="w-4 h-4 rounded border-[#313949] bg-[#0a1422] text-[#0A7C6E] focus:ring-[#0A7C6E]"
                        />
                        <span className="text-[14px] text-on-surface-variant group-hover:text-white transition-colors">
                          LCD/OLED Display terpasang
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {/* ─── STEP 2: Pengguna ─── */}
              {currentStep === 2 && (
                <div className="flex flex-col relative z-10">
                  <div className="p-8 border-b border-outline-variant/30">
                    <h2 className="font-['DM_Serif_Display',serif] text-[24px] text-white">
                      Langkah 2: Alokasi Pengguna
                    </h2>
                  </div>
                  <div className="p-8 flex flex-col gap-6">
                    <div className="flex items-center gap-2 text-on-surface-variant focus-within:ring-1 focus-within:ring-primary-fixed rounded-lg px-3 py-2 bg-[#050e1c] border border-[#313949] transition-all">
                      <Search className="w-5 h-5" />
                      <input
                        type="text"
                        placeholder="Cari nama atau email pengguna..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-transparent border-none outline-none text-[15px] w-full text-white placeholder:text-outline"
                      />
                    </div>

                    <div className="flex flex-col gap-3 max-h-[250px] overflow-y-auto pr-1">
                      {users.length === 0 && (
                        <div className="flex items-center justify-center py-8 gap-2 text-outline-variant">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-[13px]">Memuat data pengguna...</span>
                        </div>
                      )}
                      {users.length > 0 && filteredUsers.length === 0 && (
                        <p className="text-center py-4 text-outline-variant italic text-[13px]">
                          Pengguna tidak ditemukan.
                        </p>
                      )}
                      {filteredUsers.map((u) => {
                        const isSelected = selectedUser?.id === u.id;
                        return (
                          <label
                            key={u.id}
                            className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
                              isSelected
                                ? "bg-primary-container/10 border-primary shadow-[0_0_15px_rgba(123,215,198,0.1)]"
                                : "bg-[#121c2a] border-[#313949] hover:border-outline-variant"
                            }`}
                          >
                            <div className="flex items-center gap-4">
                              <div
                                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-[15px] ${
                                  isSelected
                                    ? "bg-primary text-on-primary"
                                    : "bg-surface-bright text-on-surface-variant"
                                }`}
                              >
                                {u.fullName.substring(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <div className="font-medium text-white text-[15px]">{u.fullName}</div>
                                <div className="text-[12px] text-outline">{u.email}</div>
                              </div>
                            </div>
                            <div className="relative flex items-center justify-center w-5 h-5">
                              <input
                                type="radio"
                                name="selected_user"
                                checked={isSelected}
                                onChange={() => setSelectedUser(u)}
                                className="peer appearance-none w-5 h-5 rounded-full border border-outline-variant bg-surface-container-low checked:bg-[#0A7C6E] checked:border-[#0A7C6E] transition-colors cursor-pointer"
                              />
                              <Check className="absolute w-3 h-3 text-white pointer-events-none opacity-0 peer-checked:opacity-100" />
                            </div>
                          </label>
                        );
                      })}
                    </div>

                    <hr className="border-outline-variant/30" />
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <input
                        type="checkbox"
                        checked={notifyUser}
                        onChange={(e) => setNotifyUser(e.target.checked)}
                        className="w-4 h-4 rounded border-[#313949] bg-[#0a1422] text-[#0A7C6E] focus:ring-[#0A7C6E]"
                      />
                      <span className="text-[14px] text-on-surface-variant group-hover:text-white transition-colors">
                        Kirim notifikasi ke pengguna tentang perangkat baru
                      </span>
                    </label>
                  </div>
                </div>
              )}

              {/* ─── STEP 3: Config ─── */}
              {currentStep === 3 && (
                <div className="flex flex-col relative z-10">
                  <div className="p-8 border-b border-outline-variant/30">
                    <h2 className="font-['DM_Serif_Display',serif] text-[24px] text-white">
                      Langkah 3: Config & Setpoint
                    </h2>
                  </div>
                  <div className="p-8 flex flex-col gap-6">

                    {/* Nama zona */}
                    <div className="flex flex-col gap-1.5">
                      <label className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">
                        Nama Zona / Rak <span className="text-error">*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Rak A – Bayam, Greenhouse 2"
                        value={zoneName}
                        onChange={(e) => setZoneName(e.target.value)}
                        className="w-full bg-[#0a1422] border border-[#313949] rounded-lg px-4 py-2.5 text-white focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed outline-none"
                      />
                    </div>

                    {/* Setpoints */}
                    <div className="grid grid-cols-3 gap-4">
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">
                          pH Min <span className="text-error">*</span>
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="14"
                          placeholder="5.5"
                          value={phMin}
                          onChange={(e) => setPhMin(e.target.value)}
                          className="w-full bg-[#0a1422] border border-[#313949] rounded-lg px-4 py-2.5 text-white font-['JetBrains_Mono',monospace] focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed outline-none"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">
                          pH Max <span className="text-error">*</span>
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          min="0"
                          max="14"
                          placeholder="6.5"
                          value={phMax}
                          onChange={(e) => setPhMax(e.target.value)}
                          className="w-full bg-[#0a1422] border border-[#313949] rounded-lg px-4 py-2.5 text-white font-['JetBrains_Mono',monospace] focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed outline-none"
                        />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">
                          TDS Target <span className="text-error">*</span>
                        </label>
                        <input
                          type="number"
                          step="10"
                          min="0"
                          placeholder="800"
                          value={tdsTarget}
                          onChange={(e) => setTdsTarget(e.target.value)}
                          className="w-full bg-[#0a1422] border border-[#313949] rounded-lg px-4 py-2.5 text-white font-['JetBrains_Mono',monospace] focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed outline-none"
                        />
                      </div>
                    </div>

                    {/* Config JSON preview */}
                    <div className="bg-[#050e1c] rounded-lg border border-[#313949] overflow-hidden">
                      <div className="bg-[#121c2a] px-4 py-2 border-b border-[#313949]">
                        <span className="font-['JetBrains_Mono',monospace] text-[12px] text-on-surface-variant">
                          config.json — preview
                        </span>
                      </div>
                      <pre className="p-4 overflow-x-auto text-[13px] font-['JetBrains_Mono',monospace] text-primary-fixed leading-relaxed">
                        <code>{configJson}</code>
                      </pre>
                    </div>

                    <div className="bg-secondary-container/20 rounded-lg p-4 border-l-4 border-secondary flex items-start gap-3">
                      <Cpu className="w-5 h-5 text-secondary shrink-0 mt-0.5" />
                      <p className="text-[13px] text-on-surface-variant leading-relaxed">
                        Flash konfigurasi JSON di atas ke memori ESP32 sebelum melakukan aktivasi akhir.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* ─── STEP 4: Success ─── */}
              {currentStep === 4 && (
                <div className="flex flex-col relative z-10 p-12 items-center text-center">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", damping: 12, delay: 0.1 }}
                    className="w-24 h-24 rounded-full bg-[#0A7C6E] text-white flex items-center justify-center shadow-[0_0_40px_rgba(10,124,110,0.5)] mb-6"
                  >
                    <Check className="w-12 h-12" />
                  </motion.div>

                  <h2 className="font-['DM_Serif_Display',serif] text-[36px] text-white mb-2">
                    Aktivasi Berhasil
                  </h2>
                  <p className="text-[15px] text-on-surface-variant max-w-md mb-8">
                    Perangkat berhasil didaftarkan. Sistem menunggu ping pertama dari hardware.
                  </p>

                  <div className="w-full bg-[#050e1c] border border-[#313949] rounded-xl p-6 text-left">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-4">
                      <InfoRow label="Device ID" value={deviceId} mono />
                      <InfoRow label="Owner" value={selectedUser?.fullName ?? "—"} />
                      <InfoRow label="Model Hardware" value={hardwareVersion} mono />
                      <InfoRow label="MAC Address" value={macAddress.toUpperCase()} mono />
                      <InfoRow label="Status Awal" value="offline (menunggu ping)" />
                      <InfoRow label="Firmware" value="— (belum terdaftar)" />
                      <div className="md:col-span-2 border-t border-[#313949] pt-4 mt-1 flex flex-col gap-1">
                        <span className="font-bold text-[10px] tracking-[0.05em] text-on-surface-variant uppercase">
                          Zona
                        </span>
                        <div className="flex items-center gap-2">
                          <MapPin className="w-4 h-4 text-outline" />
                          <span className="text-white text-[15px]">{zoneName}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Footer Nav */}
          <div className="p-6 border-t border-outline-variant/50 bg-[#121c2a] flex justify-between items-center relative z-10">
            {currentStep < 4 ? (
              <>
                <button
                  onClick={prevStep}
                  disabled={currentStep === 1 || isSubmitting}
                  className="px-6 py-2.5 border border-outline-variant text-on-surface-variant rounded-lg hover:bg-surface-bright hover:text-white transition-colors font-medium flex items-center gap-2 disabled:opacity-40"
                >
                  <ArrowLeft className="w-5 h-5" /> Kembali
                </button>
                <button
                  onClick={nextStep}
                  disabled={isSubmitting}
                  className="px-8 py-2.5 bg-[#0A7C6E] text-white rounded-lg hover:bg-[#005e52] transition-colors font-medium flex items-center gap-2 shadow-[0_0_15px_rgba(10,124,110,0.3)] disabled:opacity-70"
                >
                  {isSubmitting ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Memproses...</>
                  ) : currentStep === 3 ? (
                    <>Aktivasi Sekarang <ArrowRight className="w-5 h-5" /></>
                  ) : (
                    <>Selanjutnya <ArrowRight className="w-5 h-5" /></>
                  )}
                </button>
              </>
            ) : (
              <div className="w-full flex justify-end">
                <button
                  onClick={() => (window.location.href = "/devices")}
                  className="px-8 py-2.5 border border-primary-fixed text-primary-fixed rounded-lg hover:bg-primary-fixed/10 transition-colors font-medium"
                >
                  Selesai & Lihat Perangkat
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

// ─── Helper komponen baris info di step 4 ────────────────
function InfoRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-bold text-[10px] tracking-[0.05em] text-on-surface-variant uppercase">
        {label}
      </span>
      <span
        className={`text-[15px] text-white ${
          mono ? "font-['JetBrains_Mono',monospace] text-primary-fixed" : ""
        }`}
      >
        {value}
      </span>
    </div>
  );
}