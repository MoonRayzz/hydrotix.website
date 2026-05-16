"use client";

import React, { useState, useEffect, useMemo } from "react";
import { AppShell } from "@/components/layout/AppShell";
import {
  Search,
  Filter,
  Download,
  Plus,
  Wifi,
  Power,
  Settings,
  MoreVertical,
  Cpu,
  MonitorUp,
  Ban,
  Loader2,
  MapPin,
  FlaskConical,
  Zap,
  Lightbulb,
  Clock,
} from "lucide-react";
import {
  subscribeToDevices,
  subscribeToLatestReading,
  Device,
  Reading,
} from "@/lib/firestore-service";

// ─── Helper: format lastOnline Timestamp ─────────────────
function timeAgo(timestamp: any): string {
  if (!timestamp) return "—";
  const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
  const diff = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diff < 60) return "Baru saja";
  if (diff < 3600) return `${Math.floor(diff / 60)} mnt lalu`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
  return `${Math.floor(diff / 86400)} hari lalu`;
}

// ─── Helper: format nilai sensor, tampilkan "—" jika null ─
function fmt(val: number | undefined | null, decimals = 1): string {
  if (val == null || isNaN(val as number)) return "—";
  return (val as number).toFixed(decimals);
}

// ─── Sub-komponen: satu card device dengan live reading ───
function DeviceCard({
  device,
  isSelected,
  onToggle,
}: {
  device: Device;
  isSelected: boolean;
  onToggle: (id: string) => void;
}) {
  const [reading, setReading] = useState<Reading | null>(null);
  const isOnline = device.status === "online";

  useEffect(() => {
    const unsub = subscribeToLatestReading(device.id, setReading);
    return () => unsub();
  }, [device.id]);

  return (
    <div
      className={`bg-[#17202F] rounded-xl border p-6 flex flex-col relative transition-all group cursor-pointer ${
        isSelected
          ? "border-primary shadow-[0_0_20px_rgba(123,215,198,0.15)]"
          : "border-outline-variant/50 hover:border-outline-variant"
      }`}
      onClick={() => (window.location.href = `/devices/${device.id}`)}
    >
      {/* Glow strip atas */}
      <div
        className={`absolute top-0 left-0 w-full h-[2px] rounded-t-xl transition-opacity opacity-80 group-hover:opacity-100 ${
          isOnline
            ? "bg-primary shadow-[0_0_10px_#7bd7c6]"
            : "bg-error shadow-[0_0_10px_#FFB4AB]"
        }`}
      />

      {/* Header */}
      <div className="flex justify-between items-start mb-5 relative z-10">
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <div
            className="mt-1"
            onClick={(e) => {
              e.stopPropagation();
              onToggle(device.id);
            }}
          >
            <input
              type="checkbox"
              checked={isSelected}
              readOnly
              className="rounded border-outline-variant bg-surface-dim focus:ring-primary-fixed text-primary-container cursor-pointer w-4 h-4"
            />
          </div>

          <div>
            {/* Status dot + nama */}
            <div className="flex items-center gap-2 mb-1">
              <span
                className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  isOnline
                    ? "bg-secondary shadow-[0_0_6px_#abd556]"
                    : "bg-error shadow-[0_0_6px_#FFB4AB]"
                }`}
              />
              <h3 className="font-['JetBrains_Mono',monospace] font-medium text-[15px] text-white tracking-tight truncate max-w-[160px]">
                {device.name}
              </h3>
            </div>
            {/* Lokasi */}
            <p className="text-[13px] text-on-surface-variant flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
              {device.location || "—"}
            </p>
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="text-outline hover:text-white transition-colors p-1 rounded hover:bg-surface-variant"
        >
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>

      {/* Live Sensor Reading */}
      <div className="grid grid-cols-3 gap-2 mb-5">
        <div className="bg-[#121c2a] rounded-lg p-2.5 border border-outline-variant/30 text-center">
          <div className="text-[9px] font-bold tracking-widest text-outline uppercase mb-1">
            pH
          </div>
          <div className="font-['JetBrains_Mono',monospace] text-[15px] text-white font-semibold">
            {fmt(reading?.ph)}
          </div>
        </div>
        <div className="bg-[#121c2a] rounded-lg p-2.5 border border-outline-variant/30 text-center">
          <div className="text-[9px] font-bold tracking-widest text-outline uppercase mb-1">
            TDS
          </div>
          <div className="font-['JetBrains_Mono',monospace] text-[15px] text-white font-semibold">
            {reading?.tds != null ? `${fmt(reading.tds, 0)}` : "—"}
          </div>
        </div>
        <div className="bg-[#121c2a] rounded-lg p-2.5 border border-outline-variant/30 text-center">
          <div className="text-[9px] font-bold tracking-widest text-outline uppercase mb-1">
            °C
          </div>
          <div className="font-['JetBrains_Mono',monospace] text-[15px] text-white font-semibold">
            {fmt(reading?.waterTemp)}
          </div>
        </div>
      </div>

      {/* Aktuator Status */}
      <div className="mb-5">
        <div className="text-[9px] font-bold tracking-widest text-outline uppercase mb-2">
          Aktuator
        </div>
        <div className="flex gap-3">
          {/* Pompa */}
          <div className="flex items-center gap-1.5">
            <div
              className={`w-7 h-7 rounded flex items-center justify-center border ${
                device.relays?.pumpCirculation
                  ? "bg-primary-container/20 text-primary-fixed border-primary-container/50"
                  : "bg-[#121c2a] text-outline-variant border-outline-variant/30"
              }`}
            >
              <Power className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] text-on-surface-variant">Pompa</span>
          </div>
          {/* Aerator */}
          <div className="flex items-center gap-1.5">
            <div
              className={`w-7 h-7 rounded flex items-center justify-center border ${
                device.relays?.aerator
                  ? "bg-primary-container/20 text-primary-fixed border-primary-container/50"
                  : "bg-[#121c2a] text-outline-variant border-outline-variant/30"
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] text-on-surface-variant">Aerator</span>
          </div>
          {/* Grow Light */}
          <div className="flex items-center gap-1.5">
            <div
              className={`w-7 h-7 rounded flex items-center justify-center border ${
                device.relays?.growLight
                  ? "bg-yellow-500/20 text-yellow-400 border-yellow-500/40"
                  : "bg-[#121c2a] text-outline-variant border-outline-variant/30"
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
            </div>
            <span className="text-[11px] text-on-surface-variant">Lampu</span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-3 border-t border-outline-variant/30 flex justify-between items-center mt-auto">
        <div className="flex items-center gap-1.5 text-[11px] text-on-surface-variant">
          <Cpu className="w-3.5 h-3.5 text-outline" />
          <span className="font-['JetBrains_Mono',monospace]">
            {device.firmwareVersion ?? "—"}
          </span>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-outline font-['JetBrains_Mono',monospace]">
          <Clock className="w-3 h-3" />
          {timeAgo(device.lastOnline)}
        </div>
      </div>
    </div>
  );
}

// ─── Halaman Utama ────────────────────────────────────────
export default function DeviceManagementPage() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDevices, setSelectedDevices] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "online" | "offline">("all");
  const [sortBy, setSortBy] = useState<"name" | "status" | "lastOnline">("name");

  useEffect(() => {
    const unsub = subscribeToDevices((data) => {
      setDevices(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const toggleSelect = (id: string) => {
    setSelectedDevices((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const filtered = useMemo(() => {
    let list = [...devices];

    // Filter pencarian
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (d) =>
          d.id.toLowerCase().includes(q) ||
          d.name.toLowerCase().includes(q) ||
          d.location?.toLowerCase().includes(q) ||
          d.macAddress?.toLowerCase().includes(q)
      );
    }

    // Filter status
    if (filterStatus !== "all") {
      list = list.filter((d) => d.status === filterStatus);
    }

    // Sort
    if (sortBy === "status") {
      list.sort((a, b) =>
        a.status === b.status ? 0 : a.status === "online" ? -1 : 1
      );
    } else if (sortBy === "lastOnline") {
      list.sort((a, b) => {
        const ta = a.lastOnline?.toDate?.()?.getTime() ?? 0;
        const tb = b.lastOnline?.toDate?.()?.getTime() ?? 0;
        return tb - ta;
      });
    }
    // default: sudah di-sort by name dari subscribeToDevices (orderBy "name")

    return list;
  }, [devices, search, filterStatus, sortBy]);

  const onlineCount = devices.filter((d) => d.status === "online").length;

  return (
    <AppShell>
      <div className="flex-1 flex flex-col min-h-screen relative font-['Plus_Jakarta_Sans',sans-serif] text-on-surface pb-28">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="font-['DM_Serif_Display',serif] text-[30px] text-white leading-tight mb-1">
              Manajemen Perangkat
            </h1>
            <p className="text-on-surface-variant text-[15px]">
              {loading ? (
                "Memuat data..."
              ) : (
                <>
                  <span className="text-primary font-semibold">{onlineCount}</span>
                  {" dari "}
                  <span className="text-white font-semibold">{devices.length}</span>
                  {" perangkat online"}
                </>
              )}
            </p>
          </div>
          <button
            onClick={() => (window.location.href = "/provisioning")}
            className="bg-[#0A7C6E] text-white px-4 py-2.5 rounded-lg font-medium flex items-center gap-2 hover:bg-[#005e52] transition-colors shrink-0 shadow-[0_4px_12px_rgba(10,124,110,0.3)]"
          >
            <Plus className="w-5 h-5" />
            Provisioning Baru
          </button>
        </div>

        {/* Filter Bar */}
        <div
          className="rounded-lg p-4 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between border border-white/10 shadow-lg backdrop-blur-md"
          style={{
            background:
              "linear-gradient(135deg, rgba(45,63,82,0.4) 0%, rgba(45,63,82,0.1) 100%)",
          }}
        >
          <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto">
            {/* Search */}
            <div className="flex items-center gap-2 text-on-surface-variant focus-within:ring-1 focus-within:ring-primary-fixed rounded-lg px-3 py-2 bg-surface-dim border border-outline-variant w-full md:w-[280px] transition-all">
              <Search className="w-4 h-4 flex-shrink-0" />
              <input
                className="bg-transparent border-none outline-none text-[14px] w-full placeholder:text-outline text-on-surface"
                placeholder="Cari ID, nama, lokasi, MAC..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* Filter Status */}
            <select
              className="bg-surface-dim border border-outline-variant text-on-surface rounded-lg px-3 py-2 focus:ring-1 focus:ring-primary-fixed outline-none appearance-none cursor-pointer text-[14px]"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
            >
              <option value="all">Status: Semua</option>
              <option value="online">Online</option>
              <option value="offline">Offline</option>
            </select>

            {/* Sort */}
            <select
              className="bg-surface-dim border border-outline-variant text-on-surface rounded-lg px-3 py-2 focus:ring-1 focus:ring-primary-fixed outline-none appearance-none cursor-pointer text-[14px]"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
            >
              <option value="name">Urutkan: Nama</option>
              <option value="status">Urutkan: Status</option>
              <option value="lastOnline">Urutkan: Terakhir Online</option>
            </select>
          </div>

          <div className="flex gap-2 w-full md:w-auto">
            <button className="flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-surface-dim border border-outline-variant rounded-lg hover:bg-surface-variant transition-colors text-[13px]">
              <Download className="w-4 h-4" /> Export
            </button>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="text-on-surface-variant text-[14px] animate-pulse">
              Menghubungkan ke Firestore...
            </p>
          </div>
        )}

        {/* Grid Device */}
        {!loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered.map((device) => (
              <DeviceCard
                key={device.id}
                device={device}
                isSelected={selectedDevices.includes(device.id)}
                onToggle={toggleSelect}
              />
            ))}

            {filtered.length === 0 && (
              <div className="col-span-1 md:col-span-2 xl:col-span-3 py-24 text-center">
                <FlaskConical className="w-12 h-12 text-outline mx-auto mb-4 opacity-40" />
                <p className="text-outline-variant italic text-[15px]">
                  {search || filterStatus !== "all"
                    ? "Tidak ada perangkat yang cocok dengan filter."
                    : "Belum ada perangkat. Silakan tambahkan melalui Provisioning."}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Floating Action Bar (bulk action) */}
        {selectedDevices.length > 0 && (
          <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-[#313949] shadow-[0_10px_30px_rgba(0,0,0,0.5)] border border-outline-variant rounded-full px-6 py-3 flex items-center gap-6 z-30">
            <div className="text-on-surface font-medium whitespace-nowrap text-[14px]">
              <span className="text-primary-fixed font-bold mr-1">
                {selectedDevices.length}
              </span>{" "}
              perangkat dipilih
            </div>
            <div className="w-px h-5 bg-outline-variant" />
            <div className="flex items-center gap-2">
              <button className="px-4 py-1.5 rounded-full bg-primary-container hover:bg-primary-container/90 text-white text-[13px] font-medium flex items-center gap-1.5 transition-colors">
                <MonitorUp className="w-3.5 h-3.5" /> OTA Update
              </button>
              <button className="px-4 py-1.5 rounded-full border border-outline-variant hover:bg-surface-container text-on-surface text-[13px] font-medium flex items-center gap-1.5 transition-colors">
                <Ban className="w-3.5 h-3.5" /> Nonaktifkan
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}