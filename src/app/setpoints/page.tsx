"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { 
  Save, 
  RotateCcw, 
  Droplets, 
  Zap, 
  Thermometer, 
  AlertTriangle, 
  Leaf,
  ChevronDown,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  subscribeToDevices, 
  Device, 
  getSetpoints, 
  updateSetpoints 
} from "@/lib/firestore-service";

// Katalog Preset Tanaman
const cropPresets = [
  { name: "Selada (Lettuce)", phMin: 5.5, phMax: 6.5, tdsTarget: 840, tdsTol: 50, tempTarget: 22, tempTol: 2 },
  { name: "Tomat (Tomato)", phMin: 6.0, phMax: 6.5, tdsTarget: 2800, tdsTol: 100, tempTarget: 25, tempTol: 2 },
  { name: "Bayam (Spinach)", phMin: 6.0, phMax: 7.0, tdsTarget: 1400, tdsTol: 100, tempTarget: 20, tempTol: 2 },
];

export default function SetpointsPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  
  // State Form
  const [phMin, setPhMin] = useState(5.5);
  const [phMax, setPhMax] = useState(6.5);
  const [tdsTarget, setTdsTarget] = useState(840);
  const [tdsTolerance, setTdsTolerance] = useState(50);
  const [tempTarget, setTempTarget] = useState(20);
  const [tempTolerance, setTempTolerance] = useState(2);
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = subscribeToDevices((data) => {
      setDevices(data);
      if (data.length > 0 && !selectedDevice) {
        setSelectedDevice(data[0]);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // Fetch Setpoints saat device berubah
  useEffect(() => {
    const fetchSetpoints = async () => {
      if (selectedDevice) {
        const data = await getSetpoints(selectedDevice.id);
        if (data) {
          setPhMin(data.phMinOptimal || 5.5);
          setPhMax(data.phMaxOptimal || 6.5);
          
          // Reverse calculation untuk TDS (Target & Toleransi)
          if (data.tdsMinOptimal && data.tdsMaxOptimal) {
            setTdsTolerance((data.tdsMaxOptimal - data.tdsMinOptimal) / 2);
            setTdsTarget(data.tdsMinOptimal + ((data.tdsMaxOptimal - data.tdsMinOptimal) / 2));
          } else {
            setTdsTarget(data.tdsMinOptimal || 840);
            setTdsTolerance(50);
          }

          // Reverse calculation untuk Temp (Target & Toleransi)
          if (data.tempMinOptimal && data.tempMaxOptimal) {
            setTempTolerance((data.tempMaxOptimal - data.tempMinOptimal) / 2);
            setTempTarget(data.tempMinOptimal + ((data.tempMaxOptimal - data.tempMinOptimal) / 2));
          } else {
            setTempTarget(data.tempMinOptimal || 20);
            setTempTolerance(2);
          }
        }
      }
    };
    fetchSetpoints();
  }, [selectedDevice]);

  const applyPreset = (preset: typeof cropPresets[0]) => {
    setPhMin(preset.phMin);
    setPhMax(preset.phMax);
    setTdsTarget(preset.tdsTarget);
    setTdsTolerance(preset.tdsTol);
    setTempTarget(preset.tempTarget);
    setTempTolerance(preset.tempTol);
  };

  const resetDefaults = () => {
    applyPreset(cropPresets[0]); // Default ke Selada
  };

  const saveChanges = async () => {
    if (!selectedDevice) return;
    setSaving(true);
    try {
      await updateSetpoints(selectedDevice.id, {
        phMinOptimal: phMin,
        phMaxOptimal: phMax,
        tdsMinOptimal: tdsTarget - tdsTolerance,
        tdsMaxOptimal: tdsTarget + tdsTolerance,
        tempMinOptimal: tempTarget - tempTolerance,
        tempMaxOptimal: tempTarget + tempTolerance,
      });
      alert(`Konfigurasi berhasil disimpan dan dikirim ke ${selectedDevice.name}.`);
    } catch (err) {
      alert("Gagal menyimpan perubahan. Silakan coba lagi.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell>
      <div className="flex-1 flex flex-col min-h-screen relative font-['Plus_Jakarta_Sans',sans-serif] text-on-surface pb-12">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="font-['DM_Serif_Display',serif] text-[32px] text-white leading-tight mb-2">Konfigurasi Setpoint</h1>
            <p className="text-on-surface-variant text-[16px]">Tetapkan standar operasional sensor dan aktuasi untuk perangkat.</p>
            
            {/* Device Selector */}
            <div className="mt-4 flex items-center gap-3 bg-[#121c2a] border border-[#313949] rounded-lg p-1.5 w-fit shadow-sm">
              <span className="text-[12px] font-bold tracking-[0.05em] uppercase text-outline pl-2">Perangkat:</span>
              <div className="relative">
                <select 
                  value={selectedDevice?.id || ""}
                  onChange={(e) => setSelectedDevice(devices.find(d => d.id === e.target.value) || null)}
                  className="bg-[#050e1c] border border-[#313949] rounded-md px-3 py-1.5 text-[14px] text-primary-fixed font-medium outline-none appearance-none pr-8 cursor-pointer"
                >
                  {devices.map(d => <option key={d.id} value={d.id}>{d.name} ({d.id.substring(0,6)})</option>)}
                </select>
                <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-primary-fixed">
                  <ChevronDown className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex gap-3 shrink-0">
            <button 
              onClick={resetDefaults}
              className="px-4 py-2.5 rounded-lg border border-[#313949] text-on-surface-variant hover:text-white hover:bg-[#313949] transition-colors font-medium flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Batal / Reset
            </button>
            <button 
              onClick={saveChanges}
              disabled={saving || !selectedDevice}
              className="px-6 py-2.5 rounded-lg bg-[#0A7C6E] text-white font-medium hover:bg-[#005e52] transition-colors flex items-center gap-2 shadow-[0_4px_12px_rgba(10,124,110,0.3)] disabled:opacity-70"
            >
              <Save className="w-4 h-4" />
              {saving ? "Menyimpan..." : "Simpan Konfigurasi"}
            </button>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Form Parameters */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* pH Card */}
            <div className="bg-[#16202e] rounded-xl border border-[#313949] p-6 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-white opacity-5"></div>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-10 h-10 rounded-lg bg-[#7bd7c6]/10 flex items-center justify-center text-[#7bd7c6]">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-['DM_Serif_Display',serif] text-[22px] text-white">Potential Hydrogen (pH)</h3>
                  <p className="text-[12px] text-on-surface-variant font-medium">Optimal Umum: 5.5 - 6.5</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="flex flex-col gap-2">
                  <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Batas Minimum (pH)</label>
                  <input 
                    type="number" step="0.1" 
                    value={phMin} 
                    onChange={(e) => setPhMin(parseFloat(e.target.value))}
                    className="w-full bg-[#0a1422] border border-[#313949] rounded-lg px-4 py-3 text-[20px] font-['JetBrains_Mono',monospace] text-white text-center outline-none focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed transition-colors" 
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Batas Maksimum (pH)</label>
                  <input 
                    type="number" step="0.1" 
                    value={phMax} 
                    onChange={(e) => setPhMax(parseFloat(e.target.value))}
                    className="w-full bg-[#0a1422] border border-[#313949] rounded-lg px-4 py-3 text-[20px] font-['JetBrains_Mono',monospace] text-white text-center outline-none focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed transition-colors" 
                  />
                </div>
              </div>

              <div className="p-4 rounded-lg bg-[#93000a]/20 border border-[#ffb4ab]/30 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-[#ffb4ab] shrink-0 mt-0.5" />
                <p className="text-[13px] leading-relaxed text-on-surface-variant">
                  <span className="font-bold text-[#ffb4ab]">Peringatan:</span> Nilai di luar 5.0 - 7.5 dapat menyebabkan *nutrient lockout* dan merusak akar tanaman secara permanen.
                </p>
              </div>
            </div>

            {/* TDS Card */}
            <div className="bg-[#16202e] rounded-xl border border-[#313949] p-6 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-white opacity-5"></div>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-10 h-10 rounded-lg bg-[#ffb955]/10 flex items-center justify-center text-[#ffb955]">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-['DM_Serif_Display',serif] text-[22px] text-white">Total Dissolved Solids (TDS)</h3>
                  <p className="text-[12px] text-on-surface-variant font-medium">Target Nutrisi Konsentrasi</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Setpoint Target (ppm)</label>
                  <input 
                    type="number" 
                    value={tdsTarget} 
                    onChange={(e) => setTdsTarget(parseInt(e.target.value))}
                    className="w-full bg-[#0a1422] border border-[#313949] rounded-lg px-4 py-3 text-[20px] font-['JetBrains_Mono',monospace] text-white text-center outline-none focus:border-[#ffb955] focus:ring-1 focus:ring-[#ffb955] transition-colors" 
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Toleransi Fluktuasi (± ppm)</label>
                  <input 
                    type="number" 
                    value={tdsTolerance} 
                    onChange={(e) => setTdsTolerance(parseInt(e.target.value))}
                    className="w-full bg-[#0a1422] border border-[#313949] rounded-lg px-4 py-3 text-[20px] font-['JetBrains_Mono',monospace] text-white text-center outline-none focus:border-[#ffb955] focus:ring-1 focus:ring-[#ffb955] transition-colors" 
                  />
                </div>
              </div>
            </div>

            {/* Temperature Card */}
            <div className="bg-[#16202e] rounded-xl border border-[#313949] p-6 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[1px] bg-white opacity-5"></div>
              
              <div className="flex items-center gap-4 mb-6">
                <div className="w-10 h-10 rounded-lg bg-[#abd556]/10 flex items-center justify-center text-[#abd556]">
                  <Thermometer className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-['DM_Serif_Display',serif] text-[22px] text-white">Suhu Air (Water Temp)</h3>
                  <p className="text-[12px] text-on-surface-variant font-medium">Optimal: 18 - 24 °C</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Target Optimal (°C)</label>
                  <input 
                    type="number" step="0.5"
                    value={tempTarget} 
                    onChange={(e) => setTempTarget(parseFloat(e.target.value))}
                    className="w-full bg-[#0a1422] border border-[#313949] rounded-lg px-4 py-3 text-[20px] font-['JetBrains_Mono',monospace] text-white text-center outline-none focus:border-[#abd556] focus:ring-1 focus:ring-[#abd556] transition-colors" 
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Toleransi (± °C)</label>
                  <input 
                    type="number" step="0.5"
                    value={tempTolerance} 
                    onChange={(e) => setTempTolerance(parseFloat(e.target.value))}
                    className="w-full bg-[#0a1422] border border-[#313949] rounded-lg px-4 py-3 text-[20px] font-['JetBrains_Mono',monospace] text-white text-center outline-none focus:border-[#abd556] focus:ring-1 focus:ring-[#abd556] transition-colors" 
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Presets & Rules */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Katalog Preset */}
            <div className="bg-[#121c2a] rounded-xl border border-[#313949] shadow-sm flex flex-col overflow-hidden">
              <div className="p-4 border-b border-[#313949]/50 bg-[#16202e] flex items-center gap-2">
                <Leaf className="w-5 h-5 text-primary-fixed" />
                <h3 className="font-['DM_Serif_Display',serif] text-[18px] text-white">Katalog Preset</h3>
              </div>
              <div className="p-4 space-y-3">
                {cropPresets.map((preset) => (
                  <button 
                    key={preset.name}
                    onClick={() => applyPreset(preset)}
                    className="w-full text-left bg-[#16202e] border border-[#313949] hover:border-primary-fixed/50 hover:bg-[#212a3a] p-4 rounded-lg transition-all group"
                  >
                    <div className="font-bold text-[14px] text-white mb-2 group-hover:text-primary-fixed transition-colors">
                      {preset.name}
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[12px] font-['JetBrains_Mono',monospace] text-on-surface-variant">
                      <div>pH: {preset.phMin}-{preset.phMax}</div>
                      <div>TDS: {preset.tdsTarget}</div>
                      <div>Temp: {preset.tempTarget}°C</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Trigger & Notifikasi */}
            <div className="bg-[#16202e] rounded-xl border border-[#313949] p-5 shadow-sm">
              <h3 className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase mb-4">Aturan Trigger & Notifikasi</h3>
              <ul className="space-y-3 text-[13px] text-on-surface-variant leading-relaxed">
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#ffb4ab] mt-1.5 shrink-0 shadow-[0_0_8px_#ffb4ab]"></div>
                  <span><strong className="text-white">Kritis:</strong> Nilai melampaui batas toleransi. Dosing mati otomatis untuk keamanan. Alert dikirim.</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#ffb955] mt-1.5 shrink-0 shadow-[0_0_8px_#ffb955]"></div>
                  <span><strong className="text-white">Peringatan:</strong> Mendekati batas toleransi. Auto-dosing mulai melakukan koreksi bertahap.</span>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#97f3e2] mt-1.5 shrink-0 shadow-[0_0_8px_#97f3e2]"></div>
                  <span><strong className="text-white">Optimal:</strong> Sistem stabil. ML Engine mencatat profil untuk optimalisasi panen.</span>
                </li>
              </ul>
            </div>

            {/* Override Info */}
            <div className="bg-[#121c2a] p-4 rounded-xl border border-[#313949] flex gap-3">
              <Info className="w-5 h-5 text-primary-fixed shrink-0" />
              <p className="text-[12px] text-on-surface-variant leading-relaxed">
                Menyimpan konfigurasi ini akan memperbarui sistem operasi otomatis pada <strong className="text-white">{selectedDevice ? selectedDevice.name : "perangkat"}</strong> secara real-time via MQTT.
              </p>
            </div>

          </div>
        </div>

      </div>
    </AppShell>
  );
}