// src/app/api/mqtt-bridge/route.ts
// Buat folder: src/app/api/mqtt-bridge/route.ts

import { NextRequest, NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';

// Webhook secret — tambahkan MQTT_WEBHOOK_SECRET ke .env.local dan Vercel
const WEBHOOK_SECRET = process.env.MQTT_WEBHOOK_SECRET;

export async function POST(request: NextRequest) {

  // Verifikasi secret dari HiveMQ agar tidak bisa dipanggil sembarangan
  const secret = request.headers.get('x-webhook-secret');
  if (WEBHOOK_SECRET && secret !== WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();

    // HiveMQ Webhook format: { topic: string, payload: string (base64) }
    const topic: string = body.topic;
    const raw = Buffer.from(body.payload, 'base64').toString('utf-8');
    const data = JSON.parse(raw);

    // Parse topik: hydro/{userId}/{deviceId}/{type}
    const parts = topic.split('/');
    if (parts.length !== 4 || parts[0] !== 'hydro') {
      return NextResponse.json({ error: 'Invalid topic format' }, { status: 400 });
    }

    const [, userId, deviceId, type] = parts;
    const now = FieldValue.serverTimestamp();

    // ── TELEMETRY ────────────────────────────────────────────
    if (type === 'telemetry') {

      // Simpan ke devices/{deviceId}/readings
      // Sesuai interface Reading di firestore-service.ts
      await adminDb
        .collection('devices')
        .doc(deviceId)
        .collection('readings')
        .add({
          timestamp:   now,
          ph:          data.ph          ?? null,
          tds:         data.tds         ?? null,
          waterTemp:   data.waterTemp   ?? null,
          airTemp:     data.airTemp     ?? null,
          humidity:    data.humidity    ?? null,
          waterLevel:  data.waterLevel  ?? null,
          do:          data.do          ?? null,
          relayStates: data.relayStates ?? {},
          alert:       data.alert       ?? false,
        });

      // Update dokumen utama devices/{deviceId}
      // merge:true agar tidak hapus field lain (zoneName, firmwareVersion, dll)
      await adminDb
        .collection('devices')
        .doc(deviceId)
        .set({
          isOnline:    true,
          lastSeen:    now,
          ownerId:     userId,
          lastReading: {
            ph:         data.ph         ?? null,
            tds:        data.tds        ?? null,
            waterTemp:  data.waterTemp  ?? null,
            airTemp:    data.airTemp    ?? null,
            humidity:   data.humidity   ?? null,
            waterLevel: data.waterLevel ?? null,
            do:         data.do         ?? null,
            alert:      data.alert      ?? false,
            updatedAt:  now,
          },
        }, { merge: true });

      // Cek alert — simpan ke koleksi alerts/ jika ada anomali
      if (data.alert === true) {
        await adminDb.collection('alerts').add({
          deviceId:  deviceId,
          userId:    userId,
          message:   `Sensor anomaly detected on device ${deviceId}`,
          data:      { waterTemp: data.waterTemp, ph: data.ph, tds: data.tds },
          status:    'unread',
          createdAt: now,
        });
      }

      // Catat ke logs/
      await adminDb.collection('logs').add({
        type:      'telemetry',
        deviceId:  deviceId,
        userId:    userId,
        message:   `Telemetry received from ${deviceId}`,
        createdAt: now,
      });
    }

    // ── HEARTBEAT ────────────────────────────────────────────
    else if (type === 'heartbeat') {
      await adminDb
        .collection('devices')
        .doc(deviceId)
        .set({
          isOnline: true,
          lastSeen: now,
          ownerId:  userId,
        }, { merge: true });
    }

    else {
      return NextResponse.json({ error: `Unknown type: ${type}` }, { status: 400 });
    }

    return NextResponse.json({ ok: true, type, deviceId });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[mqtt-bridge] Error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

// Health check — bisa di-ping untuk cek apakah endpoint aktif
export async function GET() {
  return NextResponse.json({ status: 'mqtt-bridge active', ts: Date.now() });
}