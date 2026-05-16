"use client";

import React, { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { SensorCard } from "@/components/dashboard/SensorCard"; // Pastikan path komponen ini benar
import { Card } from "@/components/ui/Card"; // Pastikan path komponen ini benar
import { Button } from "@/components/ui/Button"; // Pastikan path komponen ini benar
import {
  Users,
  Radio,
  AlertTriangle,
  Server,
  ArrowRight,
  ArrowUp,
  Droplets,
  Zap,
  Thermometer,
  Cloud,
} from "lucide-react";
import {
  subscribeToDevices,
  subscribeToAlerts,
  subscribeToLatestReading,
  subscribeToUsers,
  subscribeToLogs,
  Reading // Import tipe data Reading agar TypeScript tidak error
} from "@/lib/firestore-service";

export default function Dashboard() {
  const [devices, setDevices] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [latestReading, setLatestReading] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Subscribe to Devices
    const unsubDevices = subscribeToDevices((data) => {
      setDevices(data);
      setLoading(false);

      // Listen to the latest reading of the first device for the summary
      if (data.length > 0) {
        // Tipe data (reading: Reading | null) ditambahkan di sini
        subscribeToLatestReading(data[0].id, (reading: Reading | null) => {
          setLatestReading(reading);
        });
      }
    });

    // Subscribe to Alerts
    const unsubAlerts = subscribeToAlerts((data) => {
      setAlerts(data);
    });

    // Subscribe to Users
    const unsubUsers = subscribeToUsers((data) => {
      setUsers(data);
    });

    // Subscribe to Recent Activity Logs
    const unsubLogs = subscribeToLogs((data) => {
      setLogs(data);
    });

    return () => {
      unsubDevices();
      unsubAlerts();
      unsubUsers();
      unsubLogs();
    };
  }, []);

  // Derived Stats
  const onlineDevices = devices.filter((d) => d.status === "online").length;
  const activeAlerts = alerts.filter((a) => a.status === "unread");

  // Helper to format timestamps safely
  const formatTime = (timestamp: any) => {
    if (!timestamp) return "Just now";
    return timestamp.toDate?.()
      ? timestamp.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : "Unknown";
  };

  const timeAgo = (timestamp: any) => {
    if (!timestamp) return "Just now";
    const date = timestamp.toDate?.() ? timestamp.toDate() : new Date();
    const minutes = Math.floor((new Date().getTime() - date.getTime()) / 60000);
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    return `${Math.floor(minutes / 60)} hr ago`;
  };

  return (
    <AppShell>
      <div className="flex-1 overflow-x-hidden p-4 md:p-8 space-y-8 font-['Plus_Jakarta_Sans',sans-serif]">
        
        {/* =========================================
            ROW 1: STAT CARDS (Sesuai Stitch HTML)
            ========================================= */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Stat 1: Total Pengguna */}
          <div className="bg-surface-container rounded-xl p-6 relative overflow-hidden group hover:bg-surface-container-high transition-colors cursor-pointer border border-outline-variant/30 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <span className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">
                Total Pengguna
              </span>
              <Users className="w-6 h-6 text-primary/70" />
            </div>
            <div className="font-['DM_Serif_Display',serif] text-[40px] text-primary-fixed leading-none">
              {users.length}
            </div>
            {/* Luminous Glow Effect */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "radial-gradient(circle at top left, rgba(10, 124, 110, 0.1) 0%, transparent 70%)",
              }}
            />
            {/* Sparkline decoration */}
            <div className="absolute bottom-0 right-0 w-24 h-12 opacity-20">
              <svg className="w-full h-full stroke-primary fill-none stroke-2" viewBox="0 0 100 30">
                <path d="M0 20 Q 25 5, 50 20 T 100 10"></path>
              </svg>
            </div>
          </div>

          {/* Stat 2: Perangkat Online */}
          <div className="bg-surface-container rounded-xl p-6 relative overflow-hidden group hover:bg-surface-container-high transition-colors cursor-pointer border border-outline-variant/30 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <span className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">
                Perangkat Online
              </span>
              <Radio className="w-6 h-6 text-secondary/70" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-['DM_Serif_Display',serif] text-[40px] text-on-surface leading-none">
                {onlineDevices}
              </span>
              <span className="font-['JetBrains_Mono',monospace] text-[14px] text-outline font-medium">
                /{devices.length}
              </span>
            </div>
            <div className="mt-3 w-full bg-surface-dim h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-secondary-fixed h-full transition-all duration-1000"
                style={{ width: `${devices.length ? Math.round((onlineDevices / devices.length) * 100) : 0}%` }}
              ></div>
            </div>
          </div>

          {/* Stat 3: Alert Aktif */}
          <div className="bg-surface-container rounded-xl p-6 relative overflow-hidden group hover:bg-surface-container-high transition-colors cursor-pointer border border-error/30 shadow-sm">
            <div className="absolute inset-0 bg-error/5 pointer-events-none"></div>
            <div className="flex justify-between items-start mb-2">
              <span className="font-bold text-[12px] tracking-[0.05em] text-error uppercase">
                Alert Aktif
              </span>
              <AlertTriangle className="w-6 h-6 text-error/70" />
            </div>
            <div className="font-['DM_Serif_Display',serif] text-[40px] text-error leading-none">
              {activeAlerts.length}
            </div>
            <div className="mt-3 font-['JetBrains_Mono',monospace] text-error/70 text-[12px] flex items-center gap-1">
              <ArrowUp className="w-3 h-3" /> {activeAlerts.filter(a => a.severity === 'critical').length} Kritis hari ini
            </div>
          </div>

          {/* Stat 4: Uptime */}
          <div className="bg-surface-container rounded-xl p-6 relative overflow-hidden group hover:bg-surface-container-high transition-colors cursor-pointer border border-outline-variant/30 shadow-sm">
            <div className="flex justify-between items-start mb-2">
              <span className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase">
                Uptime Sistem
              </span>
              <Server className="w-6 h-6 text-primary/70" />
            </div>
            <div className="font-['DM_Serif_Display',serif] text-[40px] text-primary-fixed leading-none">
              99.8<span className="text-2xl">%</span>
            </div>
            {/* Luminous Glow Effect */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: "radial-gradient(circle at top left, rgba(10, 124, 110, 0.1) 0%, transparent 70%)",
              }}
            />
          </div>
        </div>

        {/* =========================================
            ROW 2: VITAL SENSORS (Component dari kode asli Anda)
            ========================================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <SensorCard 
            title="Potential Hydrogen" 
            value={latestReading?.ph || 0} 
            unit="pH" 
            icon={Droplets} 
            status={latestReading?.ph > 7.5 || latestReading?.ph < 5.5 ? "warning" : "optimal"} 
            trend="stable" 
          />
          <SensorCard 
            title="Total Dissolved Solids" 
            value={latestReading?.tds || 0} 
            unit="ppm" 
            icon={Zap} 
            status={latestReading?.tds > 1200 ? "warning" : "optimal"} 
            trend="up" 
          />
          <SensorCard 
            title="Water Temperature" 
            value={latestReading?.waterTemp || 0} 
            unit="°C" 
            icon={Thermometer} 
            status={latestReading?.waterTemp > 28 ? "warning" : "optimal"} 
            trend="up" 
          />
          <SensorCard 
            title="Humidity" 
            value={latestReading?.humidity || 0} 
            unit="%" 
            icon={Cloud} 
            status="optimal" 
            trend="stable" 
          />
        </div>

        {/* =========================================
            ROW 3: TABLES & LISTS (Sesuai Stitch HTML)
            ========================================= */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Status Perangkat Terkini (Col: 7) */}
          <div className="lg:col-span-7 bg-surface-container rounded-xl flex flex-col border border-outline-variant/30 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-outline-variant flex justify-between items-center relative">
               {/* Ambient Glow */}
               <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: "radial-gradient(circle at top left, rgba(10, 124, 110, 0.05) 0%, transparent 70%)",
                }}
              />
              <h2 className="font-['DM_Serif_Display',serif] text-[24px] text-on-surface relative z-10">
                Status Perangkat Terkini
              </h2>
              <button className="text-primary hover:text-primary-fixed font-bold text-[12px] tracking-[0.05em] uppercase flex items-center gap-1 transition-colors relative z-10">
                Lihat Semua <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-outline-variant/50 bg-surface-dim/50">
                    <th className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase py-4 px-6 font-normal">ID PERANGKAT</th>
                    <th className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase py-4 px-6 font-normal">LOKASI</th>
                    <th className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase py-4 px-6 font-normal">STATUS</th>
                    <th className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase py-4 px-6 font-normal text-right">TERAKHIR PING</th>
                  </tr>
                </thead>
                <tbody className="font-['JetBrains_Mono',monospace] text-[14px] font-medium">
                  {devices.slice(0, 5).map((device) => (
                    <tr key={device.id} className="border-b border-outline-variant/30 hover:bg-surface-container-high transition-colors cursor-pointer">
                      <td className="py-4 px-6 text-primary-fixed">{device.name.substring(0, 12)}</td>
                      <td className="py-4 px-6 text-on-surface font-['Plus_Jakarta_Sans',sans-serif]">{device.location}</td>
                      <td className="py-4 px-6">
                        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${
                          device.status === 'online' 
                            ? 'bg-secondary-container/20 border-secondary-container/50' 
                            : 'bg-error-container/20 border-error-container/50'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${device.status === 'online' ? 'bg-secondary-fixed' : 'bg-error'}`}></span>
                          <span className={`font-bold text-[10px] tracking-[0.05em] uppercase ${device.status === 'online' ? 'text-secondary-fixed' : 'text-error'}`}>
                            {device.status}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-6 text-outline text-right">
                        {timeAgo(device.lastOnline)}
                      </td>
                    </tr>
                  ))}
                  {devices.length === 0 && !loading && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-outline-variant italic font-['Plus_Jakarta_Sans',sans-serif]">
                        Tidak ada perangkat terdaftar.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Kolom Kanan: Alert & Aktivitas (Col: 5) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Alert Terbaru */}
            <div className="bg-surface-container rounded-xl p-6 border border-outline-variant/30 shadow-sm flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-['DM_Serif_Display',serif] text-[24px] text-on-surface flex items-center gap-2">
                  <AlertTriangle className="w-6 h-6 text-error" />
                  Alert Terbaru
                </h2>
              </div>
              <div className="space-y-3 flex-1">
                {activeAlerts.slice(0, 3).map((alert) => (
                  <div key={alert.id} className="flex gap-4 p-4 rounded-lg bg-surface-dim border border-outline-variant/30 cursor-pointer hover:border-error/30 transition-colors">
                    <div className="mt-1">
                      <span className={`w-2.5 h-2.5 rounded-full inline-block ${alert.severity === 'critical' ? 'bg-error shadow-[0_0_8px_#ffb4ab]' : 'bg-tertiary-fixed-dim'}`}></span>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-medium text-[16px] text-on-surface">
                          {alert.parameter.toUpperCase()} {alert.severity === 'critical' ? 'Kritis' : 'Abnormal'}
                        </span>
                        <span className="font-['JetBrains_Mono',monospace] text-[12px] text-outline">
                          {formatTime(alert.createdAt)}
                        </span>
                      </div>
                      <p className="font-['JetBrains_Mono',monospace] text-[12px] text-outline font-medium">
                        Dev: {alert.deviceId.substring(0, 8)} | Val: {alert.value}
                      </p>
                    </div>
                  </div>
                ))}
                {activeAlerts.length === 0 && (
                  <div className="p-4 text-center">
                    <p className="text-on-surface-variant font-medium">Semua parameter normal.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Aktivitas Terakhir (Logs) */}
            <div className="bg-surface-container rounded-xl p-6 border border-outline-variant/30 shadow-sm">
              <h2 className="font-['DM_Serif_Display',serif] text-[24px] text-on-surface mb-6">
                Aktivitas Terakhir
              </h2>
              <div className="relative pl-5 border-l-2 border-outline-variant/30 space-y-6">
                {logs.slice(0, 3).map((log, index) => (
                  <div key={log.id} className="relative">
                    <span className="absolute -left-[27px] top-1.5 w-3 h-3 rounded-full bg-outline border-2 border-surface-container"></span>
                    <p className="font-medium text-[14px] text-on-surface">
                      {log.note}
                    </p>
                    <p className="font-['JetBrains_Mono',monospace] text-[12px] text-outline mt-1">
                      {log.userId === 'system' ? 'Sistem' : 'User'} - {timeAgo(log.createdAt)}
                    </p>
                  </div>
                ))}
                {logs.length === 0 && (
                   <p className="text-outline-variant text-sm italic">Belum ada aktivitas tercatat.</p>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>
    </AppShell>
  );
}