"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { 
  Settings, 
  Shield, 
  Database, 
  Bell, 
  Globe, 
  Save, 
  RotateCcw, 
  Key,
  Smartphone,
  Server,
  Loader2,
  CheckCircle2,
  ChevronDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { getSystemConfig, updateSystemConfig, SystemConfig } from "@/lib/firestore-service";

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("General");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form State
  const [config, setConfig] = useState<SystemConfig>({
    platformName: "",
    region: "",
    enableOTA: false
  });

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const data = await getSystemConfig();
        setConfig(data);
      } catch (error) {
        console.error("Gagal mengambil data sistem", error);
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSystemConfig(config);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      alert("Gagal menyimpan konfigurasi ke database.");
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { label: "General", icon: Globe },
    { label: "Security", icon: Shield },
    { label: "Database", icon: Database },
    { label: "Notifications", icon: Bell },
    { label: "Firebase Integration", icon: Server },
    { label: "API Keys", icon: Key },
  ];

  if (loading) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 font-['Plus_Jakarta_Sans',sans-serif]">
          <Loader2 className="w-10 h-10 text-[#97f3e2] animate-spin" />
          <p className="text-on-surface-variant animate-pulse">Menyinkronkan preferensi sistem...</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="flex-1 flex flex-col min-h-screen relative font-['Plus_Jakarta_Sans',sans-serif] text-on-surface pb-12">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4 px-2">
          <div>
            <h1 className="font-['DM_Serif_Display',serif] text-[32px] text-white leading-tight mb-2">Konfigurasi Sistem</h1>
            <p className="text-on-surface-variant text-[16px]">Pengaturan administratif global dan parameter inti platform.</p>
          </div>
          
          <div className="flex gap-3 items-center">
            <AnimatePresence>
              {success && (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-2 text-[#abd556] font-bold text-[14px] px-4"
                >
                  <CheckCircle2 className="w-5 h-5" /> Tersimpan
                </motion.div>
              )}
            </AnimatePresence>
            <button 
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-lg border border-[#313949] text-on-surface-variant hover:text-white hover:bg-[#313949] transition-colors font-medium flex items-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button 
              onClick={handleSave} 
              disabled={saving}
              className="px-6 py-2.5 rounded-lg bg-[#0A7C6E] text-white font-medium hover:bg-[#005e52] transition-colors flex items-center gap-2 shadow-[0_4px_12px_rgba(10,124,110,0.3)] disabled:opacity-70 min-w-[150px] justify-center"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {saving ? "Menyimpan..." : "Simpan Config"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Navigation Sidebar */}
          <div className="lg:col-span-3 bg-[#121c2a] rounded-xl border border-[#313949] p-2 flex flex-col gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.label}
                onClick={() => setActiveTab(tab.label)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-[14px] font-bold transition-all ${
                  activeTab === tab.label 
                    ? "bg-[#97f3e2]/10 text-[#97f3e2] border-r-2 border-[#97f3e2] shadow-sm" 
                    : "text-on-surface-variant hover:bg-[#16202e] hover:text-white border-r-2 border-transparent"
                }`}
              >
                <tab.icon className="w-5 h-5" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Settings Form */}
          <div className="lg:col-span-9">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="bg-[#16202e] rounded-xl border border-[#313949] p-8 shadow-xl relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-[1px] bg-white opacity-5"></div>

                {activeTab === "General" && (
                  <div className="space-y-8 relative z-10">
                    <h3 className="font-['DM_Serif_Display',serif] text-[24px] text-white border-b border-[#313949] pb-4">General Platform Settings</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Platform Name</label>
                        <input 
                          type="text" 
                          value={config.platformName} 
                          onChange={(e) => setConfig({...config, platformName: e.target.value})}
                          className="w-full bg-[#050e1c] border border-[#313949] rounded-lg px-4 py-2.5 text-white focus:border-[#97f3e2] focus:ring-1 focus:ring-[#97f3e2] outline-none transition-all text-[14px]" 
                        />
                      </div>
                      
                      <div className="flex flex-col gap-1.5">
                        <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">System Region</label>
                        <div className="relative">
                          <select 
                            value={config.region}
                            onChange={(e) => setConfig({...config, region: e.target.value})}
                            className="w-full bg-[#050e1c] border border-[#313949] rounded-lg px-4 py-2.5 text-white focus:border-[#97f3e2] focus:ring-1 focus:ring-[#97f3e2] outline-none transition-all text-[14px] appearance-none cursor-pointer"
                          >
                            <option value="South East Asia (Jakarta)">South East Asia (Jakarta)</option>
                            <option value="Singapore (SG)">Singapore (SG)</option>
                            <option value="Western Europe (AMS)">Western Europe (AMS)</option>
                          </select>
                          <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-outline">
                            <ChevronDown className="w-5 h-5" />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4 pt-6">
                      <div className="flex items-center justify-between p-5 rounded-xl bg-[#121c2a] border border-[#313949]">
                        <div className="flex gap-4 items-center">
                          <div className="w-10 h-10 rounded-full bg-[#abd556]/10 flex items-center justify-center text-[#abd556]">
                            <Smartphone className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-bold text-[14px] text-white">Enable Mobile OTA Updates</p>
                            <p className="text-[12px] text-on-surface-variant mt-0.5">Izinkan pembaruan firmware dilakukan via aplikasi seluler tenant</p>
                          </div>
                        </div>
                        
                        {/* Custom Toggle Switch */}
                        <div 
                          onClick={() => setConfig({...config, enableOTA: !config.enableOTA})}
                          className={`w-14 h-7 rounded-full relative cursor-pointer transition-colors duration-300 ${
                            config.enableOTA ? "bg-[#0A7C6E]" : "bg-[#313949]"
                          }`}
                        >
                          <motion.div 
                            animate={{ x: config.enableOTA ? 28 : 4 }}
                            className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-sm" 
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab !== "General" && (
                  <div className="p-12 flex flex-col items-center justify-center text-center space-y-6 relative z-10">
                    <div className="w-20 h-20 rounded-full bg-[#121c2a] border border-[#313949] flex items-center justify-center text-outline-variant">
                      <Settings className="w-10 h-10 animate-spin-slow" />
                    </div>
                    <div>
                      <h3 className="font-['DM_Serif_Display',serif] text-[28px] text-white mb-2">{activeTab} Settings</h3>
                      <p className="text-[14px] text-on-surface-variant max-w-sm mx-auto leading-relaxed">
                        Modul konfigurasi ini sedang dalam tahap kalibrasi untuk sistem HydroSense. Fitur akan segera tersedia.
                      </p>
                    </div>
                    <button 
                      onClick={() => setActiveTab("General")}
                      className="px-6 py-2.5 border border-[#313949] rounded-lg text-on-surface-variant hover:text-white hover:bg-[#313949] transition-colors font-medium text-[13px]"
                    >
                      Kembali ke General
                    </button>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </AppShell>
  );
}