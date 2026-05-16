// src/app/devices/[id]/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import {
  ArrowLeft,
  Cpu,
  Wifi,
  Droplets,
  Zap,
  Thermometer,
  Wind,
  Layers,
  Power,
  Settings2,
  Activity,
  Loader2,
  MapPin,
  Hash,
  Lightbulb,
  FlaskConical,
  Clock,
  AlertTriangle,
} from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import {
  getDeviceById,
  Device,
  subscribeToLatestReading,
  Reading,
  getSetpoints,
  Setpoints,
} from "@/lib/firestore-service";

// ─── Helper: format nilai sensor, tampilkan "—" jika null/undefined ──
function fmt(val: number | undefined | null, decimals = 1): string {
  if (val == null || isNaN(val as number)) return "—";
  return (val as number).toFixed(decimals);
}

// ─── Helper: format Timestamp ke string waktu ─────────────────────────
function formatTimestamp(ts: any): string {
  if (!ts) return "—";
  const date = ts?.toDate ? ts.toDate() : new Date(ts);
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// ─── Helper: cek apakah nilai di luar range setpoint ─────────────────
function isOutOfRange(
  val: number | undefined | null,
  min: number | undefined | null,
  max: number | undefined | null
): boolean {
  if (val == null || min == null || max == null) return false;
  return val < min || val > max;
}

// ─── Sensor Card ──────────────────────────────────────────────────────
interface SensorCardProps {
  label: string;
  value: string;
  unit: string;
  icon: React.ReactNode;
  color: string;
  outOfRange?: boolean;
  rangeText?: string;
}

function SensorCard({
  label,
  value,
  unit,
  icon,
  color,
  outOfRange = false,
  rangeText,
}: SensorCardProps) {
  return (
    <div
      className={`bg-[#16202e] rounded-xl border p-5 relative transition-all ${
        outOfRange
          ? "border-error/60 shadow-[0_0_16px_rgba(255,180,171,0.12)]"
          : "border-[#313949]"
      }`}
    >
      {outOfRange && (
        <div className="absolute top-3 right-3">
          <AlertTriangle className="w-4 h-4 text-error animate-pulse" />
        </div>
      )}
      <div className="flex items-center gap-2 mb-4" style={{ color }}>
        {icon}
        <span className="font-bold text-[11px] uppercase tracking-wider">{label}</span>
      </div>
      <div className="flex items-baseline gap-1.5 mb-2">
        <span className="font-['DM_Serif_Display',serif] text-[44px] text-white leading-none">
          {value}
        </span>
        {value !== "—" && (
          <span className="text-outline-variant text-[15px]">{unit}</span>
        )}
      </div>
      {rangeText && (
        <p className="text-[11px] font-['JetBrains_Mono',monospace] text-outline-variant">
          {rangeText}
        </p>
      )}
    </div>
  );
}

// ─── Relay Row ────────────────────────────────────────────────────────
function RelayRow({
  label,
  active,
  icon,
}: {
  label: string;
  active: boolean | undefined;
  icon: React.ReactNode;
}) {
  const isOn = active === true;
  return (
    <div className="flex items-center justify-between p-3 bg-[#121c2a] border border-[#313949] rounded-lg">
      <div className="flex items-center gap-3">
        <span className={isOn ? "text-[#97f3e2]" : "text-outline"}>{icon}</span>
        <span className="text-[13px] text-white font-medium">{label}</span>
      </div>
      <span
        className={`text-[10px] font-bold px-2 py-0.5 rounded font-['JetBrains_Mono',monospace] ${
          isOn
            ? "bg-[#97f3e2]/20 text-[#97f3e2]"
            : "bg-[#313949] text-outline-variant"
        }`}
      >
        {isOn ? "ON" : "OFF"}
      </span>
    </div>
  );
}

// ─── Halaman Detail ───────────────────────────────────────────────────
export default function DeviceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [device, setDevice] = useState<Device | null>(null);
  const [reading, setReading] = useState<Reading | null>(null);
  const [setpoints, setSetpoints] = useState<Setpoints | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    // Ambil data device & setpoints (one-time)
    (async () => {
      const [deviceData, spData] = await Promise.all([
        getDeviceById(id),
        getSetpoints(id),
      ]);
      setDevice(deviceData);
      setSetpoints(spData);
      setLoading(false);
    })();

    // Subscribe ke reading terbaru (real-time)
    const unsub = subscribeToLatestReading(id, setReading);
    return () => unsub();
  }, [id]);

  // ── Loading state ────────────────────────────────────────
  if (loading) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <Loader2 className="w-10 h-10 text-[#97f3e2] animate-spin" />
          <p className="text-on-surface-variant animate-pulse text-[14px]">
            Menghubungkan ke Node ESP32...
          </p>
        </div>
      </AppShell>
    );
  }

  // ── Device tidak ditemukan ───────────────────────────────
  if (!device) {
    return (
      <AppShell>
        <div className="p-10 text-center text-white">
          <p>Perangkat <code className="text-primary font-mono">{id}</code> tidak ditemukan.</p>
          <button
            onClick={() => router.push("/devices")}
            className="mt-4 text-[13px] text-outline-variant hover:text-white transition-colors flex items-center gap-1.5 mx-auto"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali
          </button>
        </div>
      </AppShell>
    );
  }

  const isOnline = device.status === "online";

  // ── Kumpulkan nilai sensor untuk ditampilkan ─────────────
  const sensors: SensorCardProps[] = [
    {
      label: "pH Air",
      value: fmt(reading?.ph),
      unit: "pH",
      icon: <Droplets className="w-5 h-5" />,
      color: "#7bd7c6",
      outOfRange: isOutOfRange(reading?.ph, setpoints?.phMinOptimal, setpoints?.phMaxOptimal),
      rangeText:
        setpoints
          ? `Target: ${fmt(setpoints.phMinOptimal)} – ${fmt(setpoints.phMaxOptimal)} pH`
          : "Target: belum diset",
    },
    {
      label: "Nutrisi (TDS)",
      value: fmt(reading?.tds, 0),
      unit: "ppm",
      icon: <Zap className="w-5 h-5" />,
      color: "#ffb955",
      outOfRange: isOutOfRange(reading?.tds, setpoints?.tdsMinOptimal, setpoints?.tdsMaxOptimal),
      rangeText:
        setpoints
          ? `Target: ${fmt(setpoints.tdsMinOptimal, 0)} – ${fmt(setpoints.tdsMaxOptimal, 0)} ppm`
          : "Target: belum diset",
    },
    {
      label: "Suhu Air",
      value: fmt(reading?.waterTemp),
      unit: "°C",
      icon: <Thermometer className="w-5 h-5" />,
      color: "#abd556",
      outOfRange: isOutOfRange(reading?.waterTemp, setpoints?.tempMinOptimal, setpoints?.tempMaxOptimal),
      rangeText:
        setpoints
          ? `Target: ${fmt(setpoints.tempMinOptimal)} – ${fmt(setpoints.tempMaxOptimal)} °C`
          : "Target: belum diset",
    },
    {
      label: "Suhu Udara",
      value: fmt(reading?.airTemp),
      unit: "°C",
      icon: <Wind className="w-5 h-5" />,
      color: "#a0c4ff",
      rangeText: "Sensor ambient",
    },
    {
      label: "Kelembapan",
      value: fmt(reading?.humidity, 0),
      unit: "%",
      icon: <Droplets className="w-5 h-5" />,
      color: "#c8b4fa",
      rangeText: "Kelembapan udara",
    },
    {
      label: "Level Air",
      value: fmt(reading?.waterLevel, 0),
      unit: "%",
      icon: <Layers className="w-5 h-5" />,
      color: "#7bd7c6",
      rangeText: "Kapasitas tangki",
    },
  ];

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto space-y-8 font-['Plus_Jakarta_Sans',sans-serif] pb-16">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/devices")}
              className="p-2 rounded-full border border-[#313949] text-on-surface-variant hover:text-white hover:bg-[#16202e] transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isOnline
                      ? "bg-[#abd556] shadow-[0_0_8px_#abd556]"
                      : "bg-[#ffb4ab] shadow-[0_0_8px_#ffb4ab]"
                  }`}
                />
                <span className="font-['JetBrains_Mono',monospace] text-[10px] text-outline font-bold tracking-widest uppercase">
                  ID: {device.id}
                </span>
              </div>
              <h2 className="font-['DM_Serif_Display',serif] text-[32px] text-white leading-none">
                {device.name}
              </h2>
            </div>
          </div>
          <button
            onClick={() => router.push(`/setpoints?device=${id}`)}
            className="flex items-center gap-2 px-4 py-2 bg-[#121c2a] border border-[#313949] rounded-lg text-[13px] font-medium hover:text-white hover:border-outline transition-colors"
          >
            <Settings2 className="w-4 h-4 text-[#97f3e2]" /> Config Setpoint
          </button>
        </div>

        {/* Layout utama */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── Kolom Kiri: Hardware Info + Aktuator ──────── */}
          <div className="lg:col-span-1 space-y-6">

            {/* Hardware Info */}
            <div className="bg-[#16202e] rounded-xl border border-[#313949] p-6 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-[0.04]">
                <Cpu className="w-24 h-24 text-white" />
              </div>
              <h3 className="text-[10px] font-bold text-outline uppercase tracking-wider mb-5 border-b border-[#313949] pb-2">
                Hardware Info
              </h3>
              <div className="space-y-3 font-['JetBrains_Mono',monospace] text-[12px]">
                <InfoRow
                  label="Status"
                  value={isOnline ? "ONLINE" : "OFFLINE"}
                  valueClass={isOnline ? "text-[#abd556]" : "text-[#ffb4ab]"}
                />
                <InfoRow
                  label="MAC Address"
                  value={device.macAddress ?? "—"}
                />
                <InfoRow
                  label="Firmware"
                  value={device.firmwareVersion ?? "—"}
                  valueClass="text-[#97f3e2]"
                />
                <InfoRow
                  label="Sinyal (RSSI)"
                  value={device.signal ?? "—"}
                />
                <InfoRow
                  label="Sumber Daya"
                  value={device.battery ?? "—"}
                />
                <InfoRow
                  label="Lokasi"
                  value={device.location ?? "—"}
                />
                <InfoRow
                  label="Auto Dosing"
                  value={device.autoDosing ? "Aktif" : "Nonaktif"}
                  valueClass={device.autoDosing ? "text-[#abd556]" : "text-outline-variant"}
                />
                <InfoRow
                  label="Terakhir Online"
                  value={formatTimestamp(device.lastOnline)}
                  small
                />
              </div>
            </div>

            {/* Aktuator */}
            <div className="bg-[#16202e] rounded-xl border border-[#313949] p-6 shadow-xl">
              <h3 className="text-[10px] font-bold text-outline uppercase tracking-wider mb-4 border-b border-[#313949] pb-2">
                Aktuator (Relay)
              </h3>
              <div className="flex flex-col gap-3">
                <RelayRow
                  label="Pompa Sirkulasi"
                  active={device.relays?.pumpCirculation}
                  icon={<Power className="w-4 h-4" />}
                />
                <RelayRow
                  label="Aerator (Oksigen)"
                  active={device.relays?.aerator}
                  icon={<Zap className="w-4 h-4" />}
                />
                <RelayRow
                  label="Grow Light"
                  active={device.relays?.growLight}
                  icon={<Lightbulb className="w-4 h-4" />}
                />
              </div>
            </div>
          </div>

          {/* ── Kolom Kanan: Live Telemetri ───────────────── */}
          <div className="lg:col-span-2 space-y-6">

            {/* Status bar real-time */}
            <div className="flex items-center justify-between bg-[#121c2a] rounded-xl border border-[#313949] p-4">
              <div className="flex items-center gap-2 text-[14px]">
                <Activity className="w-5 h-5 text-[#abd556]" />
                <span className="text-white font-medium">Live Telemetry</span>
              </div>
              <div className="flex items-center gap-4 text-[11px] font-['JetBrains_Mono',monospace]">
                {reading ? (
                  <>
                    <div className="flex items-center gap-1.5 text-outline-variant">
                      <span className="w-2 h-2 rounded-full bg-[#abd556] animate-pulse" />
                      Sinkronisasi aktif
                    </div>
                    <span className="text-outline">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {formatTimestamp(reading.timestamp)}
                    </span>
                  </>
                ) : (
                  <div className="flex items-center gap-1.5 text-outline-variant">
                    <span className="w-2 h-2 rounded-full bg-outline" />
                    Belum ada data
                  </div>
                )}
              </div>
            </div>

            {/* Grid Sensor */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {sensors.map((s) => (
                <SensorCard key={s.label} {...s} />
              ))}
            </div>

            {/* DO (Dissolved Oxygen) — field tersendiri */}
            <div className="bg-[#16202e] rounded-xl border border-[#313949] p-5">
              <div className="flex items-center gap-2 mb-3 text-[#7bd7c6]">
                <FlaskConical className="w-5 h-5" />
                <span className="font-bold text-[11px] uppercase tracking-wider">
                  Dissolved Oxygen (DO)
                </span>
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="font-['DM_Serif_Display',serif] text-[44px] text-white leading-none">
                  {fmt(reading?.do)}
                </span>
                {reading?.do != null && (
                  <span className="text-outline-variant text-[15px]">mg/L</span>
                )}
              </div>
              <p className="text-[11px] text-outline-variant font-['JetBrains_Mono',monospace] mt-1">
                Oksigen terlarut dalam air
              </p>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

// ─── Helper komponen baris info ───────────────────────────
function InfoRow({
  label,
  value,
  valueClass = "text-white",
  small = false,
}: {
  label: string;
  value: string;
  valueClass?: string;
  small?: boolean;
}) {
  return (
    <div className="flex justify-between items-start border-b border-[#313949] pb-2 last:border-0 last:pb-0 gap-2">
      <span className="text-on-surface-variant flex-shrink-0">{label}</span>
      <span
        className={`${valueClass} text-right ${small ? "text-[11px]" : ""} truncate max-w-[160px]`}
        title={value}
      >
        {value}
      </span>
    </div>
  );
}