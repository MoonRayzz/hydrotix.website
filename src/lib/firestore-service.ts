import { 
  collection, 
  query, 
  onSnapshot, 
  orderBy, 
  limit, 
  Timestamp,
  doc,
  getDoc,
  setDoc,
  addDoc
} from "firebase/firestore";
import { db } from "./firebase";

// ==========================================
// --- TYPES & INTERFACES ---
// ==========================================

export interface Device {
  id: string;
  ownerId: string;
  name: string;
  location: string;
  status: "online" | "offline";
  autoDosing: boolean;
  lastOnline: Timestamp;
  relays?: {
    pumpCirculation: boolean;
    aerator: boolean;
    growLight: boolean;
  };
  macAddress?: string;
  firmwareVersion?: string;
  signal?: string;
  battery?: string;
}

export interface Reading {
  id: string;
  timestamp: Timestamp;
  ph: number;
  tds: number;
  waterTemp: number;
  airTemp: number;
  humidity: number;
  waterLevel: number;
  do: number;
}

export interface Schedule {
  id: string;
  actuatorId: string;
  actuatorName: string;
  startTime: string;
  endTime: string;
  activeDays: number[];
  isActive: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface RecipeConfig {
  pumpADuration: number;
  pumpBDuration: number;
  dosingInterval: number;
  updatedAt: Timestamp;
}

export interface Setpoints {
  phMinOptimal: number;
  phMaxOptimal: number;
  tdsMinOptimal: number;
  tdsMaxOptimal: number;
  tempMinOptimal: number;
  tempMaxOptimal: number;
  updatedAt?: Timestamp;
}

export interface Alert {
  id: string;
  deviceId: string;
  parameter: string;
  severity: "critical" | "warning";
  value: number;
  status: "unread" | "read" | "resolved";
  createdAt: Timestamp;
  resolvedAt?: Timestamp | null;
}

export interface Log {
  id: string;
  userId: string;
  deviceId: string;
  note: string;
  currentPh: number;
  currentTds: number;
  currentTemp: number;
  createdAt: Timestamp;
  imageUrl?: string;
}

export interface User {
  id: string;
  role: "Admin" | "User";
  fullName: string;
  email: string;
  phone: string;
  location: string;
  createdAt: Timestamp;
  deviceCount?: number;
  isActive?: boolean;
}

// Tambahan properti downloadUrl, fileName, fileSize untuk Storage
export interface OtaRelease {
  id: string;
  version: string;
  date: Timestamp | Date | any; 
  type: "stable" | "beta" | "rc" | "archive";
  description?: string;
  desc?: string; 
  devices?: number;
  status?: string;
  downloadUrl?: string; // <-- Tambahan
  fileName?: string;    // <-- Tambahan
  fileSize?: number;    // <-- Tambahan
}

export interface BroadcastNotification {
  id?: string;
  title: string;
  message: string;
  type: "error" | "success" | "warning";
  reach: string;
  priority: "Low" | "Critical" | "Warning";
  createdAt: any;
  targetCount?: number;
  readCount?: number;
}

export interface SystemConfig {
  platformName: string;
  region: string;
  enableOTA: boolean;
  updatedAt?: Timestamp;
}

// ==========================================
// --- SUBSCRIPTION SERVICES (REAL-TIME) ---
// ==========================================

export const subscribeToDevices = (callback: (devices: Device[]) => void) => {
  const q = query(collection(db, "devices"), orderBy("name", "asc"));
  return onSnapshot(q, (snapshot) => {
    const devices = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Device[];
    callback(devices);
  });
};

export const subscribeToAlerts = (callback: (alerts: Alert[]) => void) => {
  const q = query(collection(db, "alerts"), orderBy("createdAt", "desc"), limit(20));
  return onSnapshot(q, (snapshot) => {
    const alerts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Alert[];
    callback(alerts);
  });
};

export const subscribeToLogs = (callback: (logs: Log[]) => void) => {
  const q = query(collection(db, "logs"), orderBy("createdAt", "desc"), limit(50));
  return onSnapshot(q, (snapshot) => {
    const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Log[];
    callback(logs);
  });
};

export const subscribeToUsers = (callback: (users: User[]) => void) => {
  const q = query(collection(db, "users"), orderBy("fullName", "asc"));
  return onSnapshot(q, (snapshot) => {
    const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as User[];
    callback(users);
  });
};

export const subscribeToHistoricalReadings = (deviceId: string, limitCount: number, callback: (readings: Reading[]) => void) => {
  const q = query(collection(db, `devices/${deviceId}/readings`), orderBy("timestamp", "desc"), limit(limitCount));
  return onSnapshot(q, (snapshot) => {
    const readings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Reading[];
    callback(readings.reverse());
  });
};

export const subscribeToLatestReading = (deviceId: string, callback: (reading: Reading | null) => void) => {
  const q = query(
    collection(db, `devices/${deviceId}/readings`),
    orderBy("timestamp", "desc"),
    limit(1)
  );

  return onSnapshot(q, (snapshot) => {
    if (snapshot.empty) {
      callback(null);
    } else {
      const docSnap = snapshot.docs[0];
      callback({ id: docSnap.id, ...docSnap.data() } as Reading);
    }
  });
};

export const subscribeToSchedules = (deviceId: string, callback: (schedules: Schedule[]) => void) => {
  const q = query(collection(db, `devices/${deviceId}/schedules`), orderBy("createdAt", "asc"));
  return onSnapshot(q, (snapshot) => {
    const schedules = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Schedule[];
    callback(schedules);
  });
};

export const subscribeToOtaReleases = (callback: (releases: OtaRelease[]) => void) => {
  const q = query(collection(db, "ota_releases"), orderBy("date", "desc"));
  return onSnapshot(q, (snapshot) => {
    const releases = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as OtaRelease[];
    callback(releases);
  });
};

export const subscribeToNotifications = (callback: (notifications: BroadcastNotification[]) => void) => {
  const q = query(collection(db, "notifications"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const data = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as BroadcastNotification[];
    callback(data);
  });
};

// ==========================================
// --- FETCH SERVICES (ONE-TIME GET) ---
// ==========================================

export const getDeviceById = async (id: string): Promise<Device | null> => {
  const docSnap = await getDoc(doc(db, "devices", id));
  return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as Device) : null;
};

export const getUserById = async (id: string): Promise<User | null> => {
  const docSnap = await getDoc(doc(db, "users", id));
  return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as User) : null;
};

export const getSetpoints = async (deviceId: string): Promise<Setpoints | null> => {
  const docSnap = await getDoc(doc(db, `devices/${deviceId}/config/setpoints`));
  return docSnap.exists() ? (docSnap.data() as Setpoints) : null;
};

export const getRecipeConfig = async (deviceId: string): Promise<RecipeConfig | null> => {
  const docSnap = await getDoc(doc(db, `devices/${deviceId}/recipe/config`));
  return docSnap.exists() ? (docSnap.data() as RecipeConfig) : null;
};

export const getSystemConfig = async (): Promise<SystemConfig> => {
  const docRef = doc(db, "system", "config");
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return docSnap.data() as SystemConfig;
  }
  return {
    platformName: "Hydrotix Admin Portal",
    region: "South East Asia (Jakarta)",
    enableOTA: false
  };
};

// ==========================================
// --- UPDATE & CREATE SERVICES ---
// ==========================================

export const updateSetpoints = async (deviceId: string, data: Partial<Setpoints>) => {
  const docRef = doc(db, `devices/${deviceId}/config/setpoints`);
  await setDoc(docRef, { ...data, updatedAt: Timestamp.now() }, { merge: true });
};

export const updateRecipeConfig = async (deviceId: string, data: Partial<RecipeConfig>) => {
  const docRef = doc(db, `devices/${deviceId}/recipe/config`);
  await setDoc(docRef, { ...data, updatedAt: Timestamp.now() }, { merge: true });
};

export const updateDeviceStatus = async (deviceId: string, status: "online" | "offline", autoDosing?: boolean) => {
  const docRef = doc(db, "devices", deviceId);
  const dataToUpdate: any = { status, lastOnline: Timestamp.now() };
  if (autoDosing !== undefined) dataToUpdate.autoDosing = autoDosing;
  await setDoc(docRef, dataToUpdate, { merge: true });
};

export const createUser = async (data: Omit<User, "id" | "createdAt">) => {
  const newDocRef = doc(collection(db, "users"));
  await setDoc(newDocRef, { ...data, isActive: true, createdAt: Timestamp.now() });
  return newDocRef.id;
};

export const provisionDevice = async (data: any) => {
  const deviceId = data.id || doc(collection(db, "devices")).id;
  const newDocRef = doc(db, "devices", deviceId);
  
  await setDoc(newDocRef, {
    ...data,
    status: "offline",
    lastOnline: Timestamp.now(),
    autoDosing: false,
    relays: { pumpCirculation: false, aerator: false, growLight: false }
  });
  return deviceId;
};

export const sendNotification = async (data: Omit<BroadcastNotification, "createdAt">) => {
  const collectionRef = collection(db, "notifications");
  await addDoc(collectionRef, {
    ...data,
    createdAt: Timestamp.now()
  });
};

export const updateSystemConfig = async (data: Partial<SystemConfig>) => {
  const docRef = doc(db, "system", "config");
  await setDoc(docRef, { ...data, updatedAt: Timestamp.now() }, { merge: true });
};