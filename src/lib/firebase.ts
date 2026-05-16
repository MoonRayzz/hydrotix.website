import { initializeApp, getApps, getApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage"; // <-- Tambahkan import ini

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const missingKeys = [
  !firebaseConfig.apiKey && "NEXT_PUBLIC_FIREBASE_API_KEY",
  !firebaseConfig.authDomain && "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
  !firebaseConfig.projectId && "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
  !firebaseConfig.appId && "NEXT_PUBLIC_FIREBASE_APP_ID"
].filter(Boolean);

if (missingKeys.length > 0) {
  console.error("Missing Firebase environment variables:", missingKeys.join(", "));
}

// Singleton pattern untuk mencegah inisialisasi ulang saat hot-reload di Next.js
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app); // <-- Inisialisasi Storage

export { app, db, auth, storage }; // <-- Pastikan 'storage' ikut diekspor