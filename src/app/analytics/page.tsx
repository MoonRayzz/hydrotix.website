"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { 
  TrendingUp, 
  Download, 
  ArrowUpRight,
  Droplets,
  Zap,
  Thermometer,
  Calendar,
  Filter,
  CheckCircle2,
  ChevronDown
} from "lucide-react";
import { motion } from "framer-motion";

// Import Service Firebase
import { 
  subscribeToDevices, 
  Device, 
  subscribeToLatestReading, 
  Reading,
  subscribeToHistoricalReadings
} from "@/lib/firestore-service";

// Import Chart.js
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function AnalyticsPage() {
  // State untuk form download
  const [dateRange, setDateRange] = useState("Last 7 Days");
  const [reportFormat, setReportFormat] = useState("PDF");
  
  // State untuk Data Firebase
  const [devices, setDevices] = useState<Device[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [latestReading, setLatestReading] = useState<Reading | null>(null);
  const [historicalReadings, setHistoricalReadings] = useState<Reading[]>([]);
  const [activeParam, setActiveParam] = useState<"ph" | "tds" | "waterTemp">("ph");

  // Subsribe ke Perangkat
  useEffect(() => {
    const unsub = subscribeToDevices((data) => {
      setDevices(data);
      if (data.length > 0 && !selectedDevice) {
        setSelectedDevice(data[0]);
      }
    });
    return () => unsub();
  }, []);

  // Subscribe ke Telemetri saat perangkat dipilih
  useEffect(() => {
    if (selectedDevice) {
      const unsubLatest = subscribeToLatestReading(selectedDevice.id, (reading) => {
        setLatestReading(reading);
      });
      const unsubHist = subscribeToHistoricalReadings(selectedDevice.id, 24, (readings) => {
        setHistoricalReadings(readings);
      });
      return () => {
        unsubLatest();
        unsubHist();
      };
    }
  }, [selectedDevice]);

  // Handle Export Laporan
  const handleExport = () => {
    alert(`Menyiapkan laporan telemetry untuk perangkat ${selectedDevice?.name || "Semua"} dengan format ${reportFormat}. Rentang Waktu: ${dateRange}.`);
  };

  // Konfigurasi Chart.js
  const getChartColor = () => {
    if (activeParam === "ph") return { border: "#7bd7c6", fill: "rgba(123, 215, 198, 0.1)" }; // Primary
    if (activeParam === "tds") return { border: "#ffb955", fill: "rgba(255, 185, 85, 0.1)" }; // Tertiary
    return { border: "#abd556", fill: "rgba(171, 213, 86, 0.1)" }; // Secondary
  };

  const chartColors = getChartColor();

  const chartData = {
    labels: historicalReadings.map(r => r.timestamp?.toDate().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) || "-"),
    datasets: [
      {
        label: activeParam.toUpperCase(),
        data: historicalReadings.map(r => (r as any)[activeParam] || 0),
        borderColor: chartColors.border,
        backgroundColor: chartColors.fill,
        fill: true,
        tension: 0.4,
        pointRadius: 2,
        pointHoverRadius: 5,
        borderWidth: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#121c2a',
        titleFont: { family: 'Plus Jakarta Sans', size: 11 },
        bodyFont: { family: 'JetBrains Mono', size: 13, weight: 'bold' as const },
        borderColor: '#313949',
        borderWidth: 1,
        padding: 12,
        displayColors: false,
        callbacks: {
          label: (context: any) => `${context.parsed.y} ${activeParam === 'tds' ? 'ppm' : activeParam === 'waterTemp' ? '°C' : 'pH'}`
        }
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#879390', font: { size: 10, family: 'JetBrains Mono' } },
        border: { display: false }
      },
      y: {
        grid: { color: 'rgba(49, 57, 73, 0.5)' },
        ticks: { color: '#879390', font: { size: 10, family: 'JetBrains Mono' } },
        border: { display: false }
      },
    },
  };

  return (
    <AppShell>
      <div className="flex-1 flex flex-col min-h-screen relative font-['Plus_Jakarta_Sans',sans-serif] text-on-surface pb-12">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="font-['DM_Serif_Display',serif] text-[32px] text-white leading-tight mb-2">Reports & Analytics</h1>
            <p className="text-on-surface-variant text-[16px]">Export data telemetri historis dan analisis performa sistem.</p>
          </div>
          
          {/* Global Device Selector untuk Analytics */}
          <div className="flex items-center gap-3 bg-[#121c2a] border border-[#313949] rounded-lg p-1.5 shadow-sm">
            <span className="text-[12px] font-bold tracking-[0.05em] uppercase text-outline pl-2">Filter Perangkat:</span>
            <div className="relative">
              <select 
                value={selectedDevice?.id || ""}
                onChange={(e) => setSelectedDevice(devices.find(d => d.id === e.target.value) || null)}
                className="bg-[#050e1c] border border-[#313949] rounded-md px-3 py-1.5 text-[14px] text-[#97f3e2] font-medium outline-none appearance-none pr-8 cursor-pointer"
              >
                {devices.map(d => <option key={d.id} value={d.id}>{d.name} ({d.id.substring(0,6)})</option>)}
              </select>
              <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#97f3e2]">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>

        {/* Top Indicator Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { 
              label: "pH Level Terakhir", 
              val: latestReading?.ph || 0, 
              unit: "pH", 
              trend: "Stabil", 
              status: "optimal", 
              icon: Droplets,
              color: "text-[#7bd7c6]" 
            },
            { 
              label: "TDS Terakhir", 
              val: latestReading?.tds || 0, 
              unit: "ppm", 
              trend: "Naik", 
              status: "warning", 
              icon: Zap,
              color: "text-[#ffb955]"
            },
            { 
              label: "Suhu Air", 
              val: latestReading?.waterTemp || 0, 
              unit: "°C", 
              trend: "Stabil", 
              status: "optimal", 
              icon: Thermometer,
              color: "text-[#abd556]"
            },
            { 
              label: "Keberhasilan Dosing", 
              val: "100", 
              unit: "%", 
              trend: "Optimal", 
              status: "optimal", 
              icon: CheckCircle2,
              color: "text-white"
            },
          ].map((stat, i) => (
            <div key={i} className="bg-[#121c2a] rounded-xl border border-[#313949] p-6 flex flex-col relative overflow-hidden group">
              <div className="absolute top-0 right-0 p-4 opacity-5">
                <stat.icon className={`w-16 h-16 ${stat.color}`} />
              </div>
              <div className="flex justify-between items-start mb-2 relative z-10">
                <p className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">{stat.label}</p>
                <div className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-bold font-['JetBrains_Mono',monospace] ${
                  stat.status === 'optimal' ? 'bg-[#abd556]/10 text-[#abd556]' : 'bg-[#ffb4ab]/10 text-[#ffb4ab]'
                }`}>
                  {stat.trend} <ArrowUpRight className="w-3 h-3" />
                </div>
              </div>
              <div className="flex items-baseline gap-2 relative z-10">
                <p className="font-['DM_Serif_Display',serif] text-[36px] text-white leading-none">{stat.val}</p>
                <p className="text-[14px] text-on-surface-variant font-medium">{stat.unit}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          
          {/* Main Chart Area (2/3 width) */}
          <div className="xl:col-span-2 bg-[#16202e] rounded-xl border border-[#313949] p-6 shadow-sm flex flex-col min-h-[400px]">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
              <div>
                <h3 className="font-['DM_Serif_Display',serif] text-[24px] text-white mb-1">Tren Sensor {activeParam.toUpperCase()}</h3>
                <p className="text-[14px] text-on-surface-variant">Data historis telemetri untuk 24 jam terakhir.</p>
              </div>
              
              <div className="flex gap-2 bg-[#050e1c] p-1 rounded-lg border border-[#313949]">
                <button 
                  onClick={() => setActiveParam("ph")}
                  className={`px-4 py-1.5 rounded-md text-[12px] font-bold transition-all ${activeParam === 'ph' ? 'bg-[#2c3545] text-[#7bd7c6]' : 'text-on-surface-variant hover:text-white'}`}
                >
                  pH Air
                </button>
                <button 
                  onClick={() => setActiveParam("tds")}
                  className={`px-4 py-1.5 rounded-md text-[12px] font-bold transition-all ${activeParam === 'tds' ? 'bg-[#2c3545] text-[#ffb955]' : 'text-on-surface-variant hover:text-white'}`}
                >
                  TDS (ppm)
                </button>
                <button 
                  onClick={() => setActiveParam("waterTemp")}
                  className={`px-4 py-1.5 rounded-md text-[12px] font-bold transition-all ${activeParam === 'waterTemp' ? 'bg-[#2c3545] text-[#abd556]' : 'text-on-surface-variant hover:text-white'}`}
                >
                  Suhu (°C)
                </button>
              </div>
            </div>

            <div className="flex-1 w-full relative">
              {historicalReadings.length > 0 ? (
                <Line data={chartData} options={chartOptions} />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center border-2 border-dashed border-[#313949] rounded-xl">
                  <TrendingUp className="w-10 h-10 text-outline-variant mb-4" />
                  <p className="text-on-surface-variant text-[14px]">Belum ada data telemetri historis untuk perangkat ini.</p>
                </div>
              )}
            </div>
            
            <div className="flex justify-between items-center mt-6 pt-4 border-t border-[#313949]/50">
               <span className="font-['JetBrains_Mono',monospace] text-[12px] text-outline-variant inline-block bg-[#121c2a] px-2 py-1 rounded">Visualisasi 24 Titik Data Terakhir</span>
               <span className="text-[12px] text-outline-variant flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-[#abd556] animate-pulse"></div> Live Updates Aktif</span>
            </div>
          </div>

          {/* Report Configuration Form (1/3 width) - 100% Persis HTML Stitch */}
          <div className="bg-[#16202e] rounded-xl border border-[#313949] p-6 shadow-sm flex flex-col justify-between">
            <div>
              <h3 className="font-['DM_Serif_Display',serif] text-[24px] text-white mb-1">Export Laporan</h3>
              <p className="text-[14px] text-on-surface-variant mb-6">Unduh data mentah atau laporan performa bulanan.</p>

              <div className="flex flex-col gap-6">
                {/* Tipe Laporan */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Tipe Laporan</label>
                  <div className="relative">
                    <select className="w-full bg-[#050e1c] border border-[#313949] rounded-lg px-4 py-3 text-white focus:border-[#97f3e2] focus:ring-1 focus:ring-[#97f3e2] outline-none transition-all text-[14px] appearance-none cursor-pointer">
                      <option>Telemetri Sensor Penuh</option>
                      <option>Ringkasan Aktuator / Dosing</option>
                      <option>Sistem &amp; Keamanan</option>
                    </select>
                    <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-outline">
                      <ChevronDown className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                {/* Date Range */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Rentang Waktu</label>
                  <div className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-outline">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <select 
                      value={dateRange}
                      onChange={(e) => setDateRange(e.target.value)}
                      className="w-full bg-[#050e1c] border border-[#313949] rounded-lg pl-12 pr-4 py-3 text-white focus:border-[#97f3e2] focus:ring-1 focus:ring-[#97f3e2] outline-none transition-all text-[14px] appearance-none cursor-pointer"
                    >
                      <option>Hari Ini</option>
                      <option>7 Hari Terakhir</option>
                      <option>Bulan Ini</option>
                      <option>Kustom...</option>
                    </select>
                    <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-outline">
                      <ChevronDown className="w-5 h-5" />
                    </div>
                  </div>
                </div>

                {/* Target Pengguna & Format */}
                <div className="flex flex-col lg:flex-row gap-6">
                  <div className="flex-1 flex flex-col gap-1.5">
                    <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Target Pengguna</label>
                    <div className="relative">
                      <select className="w-full bg-[#2c3545] border border-[#313949] rounded-lg px-3 py-2 font-['JetBrains_Mono',monospace] text-[13px] text-white focus:border-[#97f3e2] focus:ring-1 focus:ring-[#97f3e2] outline-none transition-all appearance-none cursor-pointer">
                        <option>Semua Pengguna</option>
                        <option>Admin Only</option>
                        <option>Spesifik Wilayah...</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex-1 flex flex-col gap-1.5">
                    <label className="font-bold text-[10px] tracking-[0.05em] text-outline uppercase">Format Output</label>
                    <div className="flex gap-4 mt-1 font-['JetBrains_Mono',monospace] text-[13px] text-white">
                      <label className="flex items-center gap-2 cursor-pointer hover:text-[#97f3e2] transition-colors">
                        <input 
                          type="radio" 
                          name="format" 
                          value="PDF"
                          checked={reportFormat === "PDF"}
                          onChange={() => setReportFormat("PDF")}
                          className="form-radio text-[#97f3e2] focus:ring-[#97f3e2] bg-[#2c3545] border-[#313949] h-4 w-4" 
                        />
                        <span>PDF</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer hover:text-[#97f3e2] transition-colors">
                        <input 
                          type="radio" 
                          name="format" 
                          value="Excel"
                          checked={reportFormat === "Excel"}
                          onChange={() => setReportFormat("Excel")}
                          className="form-radio text-[#97f3e2] focus:ring-[#97f3e2] bg-[#2c3545] border-[#313949] h-4 w-4" 
                        />
                        <span>Excel (XLSX)</span>
                      </label>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* Export Button */}
            <div className="mt-8 flex justify-end pt-6 border-t border-[#313949]">
              <button 
                onClick={handleExport}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#97f3e2] text-[#00201b] rounded-lg font-bold text-[12px] tracking-[0.05em] uppercase hover:bg-[#7bd7c6] transition-colors shadow-[0_4px_12px_rgba(151,244,226,0.2)]"
              >
                <Download className="w-4 h-4" /> Unduh Laporan
              </button>
            </div>
          </div>

        </div>
      </div>
    </AppShell>
  );
}