"use client";

import React from "react";
import { Mail, Lock, Eye, EyeOff, Building2, Activity, Cpu } from "lucide-react";
import { motion } from "framer-motion";
import { auth } from "@/lib/firebase"; // Ini dipastikan menembak ke Firebase Auth asli Anda
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [googleLoading, setGoogleLoading] = React.useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // Logic ini BUKAN dummy, melainkan koneksi asli ke Firebase
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/");
    } catch (err: unknown) {
      console.error("Login error:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Gagal masuk. Silakan periksa kembali kredensial Anda.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setGoogleLoading(true);
    const provider = new GoogleAuthProvider();

    try {
      await signInWithPopup(auth, provider);
      router.push("/");
    } catch (err: unknown) {
      console.error("Google Login error:", err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Gagal masuk dengan Google. Silakan coba lagi.";
      setError(errorMessage);
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    // Menggunakan Grid agar panel kiri & kanan memiliki lebar yang absolut (50:50) dan tidak saling gencet
    <div className="h-screen w-full grid grid-cols-1 lg:grid-cols-2 overflow-hidden bg-background text-on-surface font-['Plus_Jakarta_Sans',sans-serif]">
      
      {/* Left Brand Panel (Hidden on Mobile) */}
      <div className="hidden lg:flex flex-col justify-between h-full bg-[#0A2520] relative p-10 overflow-hidden">
        {/* Grid Pattern Background */}
        <div className="absolute inset-0 z-0 pointer-events-none opacity-30 scientific-grid"></div>

        {/* Logo & Brand */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="relative z-10 flex items-center gap-3"
        >
          <div className="w-8 h-8 rounded bg-primary-fixed flex items-center justify-center">
            <span className="text-on-primary-fixed font-bold text-xl leading-none">H</span>
          </div>
          <span className="font-['DM_Serif_Display',serif] text-[20px] text-white leading-none mt-1">
            Hydrotix
          </span>
        </motion.div>

        {/* Center Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="relative z-10 flex flex-col justify-center items-start flex-grow w-full max-w-[480px] mx-auto"
        >
          <h1 className="font-['DM_Serif_Display',serif] text-[48px] text-white mb-4 leading-[1.1] w-full">
            Admin
            <br />
            Dashboard
          </h1>
          <p className="text-[18px] text-on-surface-variant mb-6 w-full">
            Platform manajemen IoT hidroponik terpusat
          </p>

          {/* Image Illustration (Dummy Unsplash, bisa diganti nanti) */}
          <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl my-4 border border-primary-fixed/20 bg-surface-container-lowest">
            <img
              src="https://images.unsplash.com/photo-1530836369250-ef71a3f5e48c?q=80&w=800&auto=format&fit=crop"
              alt="Hydrotix System Setup"
              className="w-full h-[240px] object-cover opacity-90 hover:opacity-100 transition-opacity duration-500"
            />
            {/* Gradient overlay agar gambar menyatu dengan background */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A2520] to-transparent opacity-80"></div>
          </div>

          {/* Feature Badges */}
          <div className="flex flex-row flex-wrap gap-3 mt-6 w-full">
            <div className="flex items-center gap-2 bg-[#003730] rounded-full px-4 py-2 border border-[#005046]">
              <Building2 className="w-[18px] h-[18px] text-primary-fixed" />
              <span className="text-sm font-medium text-white whitespace-nowrap">Multi-Tenant</span>
            </div>
            <div className="flex items-center gap-2 bg-[#003730] rounded-full px-4 py-2 border border-[#005046]">
              <Activity className="w-[18px] h-[18px] text-primary-fixed" />
              <span className="text-sm font-medium text-white whitespace-nowrap">Real-Time Monitoring</span>
            </div>
            <div className="flex items-center gap-2 bg-[#003730] rounded-full px-4 py-2 border border-[#005046]">
              <Cpu className="w-[18px] h-[18px] text-primary-fixed" />
              <span className="text-sm font-medium text-white whitespace-nowrap">Hardware-as-a-Service</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Right Login Panel */}
      <div className="h-full bg-surface relative flex flex-col p-6 md:p-10 overflow-y-auto">
        {/* Mobile Header */}
        <div className="flex justify-end lg:hidden mb-12">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary-fixed flex items-center justify-center">
              <span className="text-on-primary-fixed font-bold text-xs leading-none">H</span>
            </div>
            <span className="font-['DM_Serif_Display',serif] text-[18px] text-on-surface leading-none mt-1">
              Hydrotix
            </span>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="flex-grow flex flex-col justify-center items-center w-full"
        >
          <div className="w-full max-w-[400px]">
            <h2 className="font-['DM_Serif_Display',serif] text-[36px] text-on-surface mb-2">
              Administrator Login
            </h2>
            <p className="text-[16px] text-on-surface-variant mb-12">
              Masuk ke panel pengelolaan Hydrotix
            </p>

            <form onSubmit={handleLogin} className="space-y-6">
              {/* Email Field */}
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="email"
                  className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase"
                >
                  Email
                </label>
                <div className="relative group">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-outline-variant group-focus-within:text-primary-fixed transition-colors" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@hydrotix.id"
                    required
                    className="w-full bg-surface-container-low border border-outline-variant rounded-[10px] py-3 pl-10 pr-4 text-on-surface placeholder-outline focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed transition-all text-[16px] shadow-sm outline-none"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="password"
                  className="font-bold text-[12px] tracking-[0.05em] text-on-surface-variant uppercase"
                >
                  Kata Sandi
                </label>
                <div className="relative group">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-outline-variant group-focus-within:text-primary-fixed transition-colors" />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    className="w-full bg-surface-container-low border border-outline-variant rounded-[10px] py-3 pl-10 pr-10 text-on-surface placeholder-outline focus:border-primary-fixed focus:ring-1 focus:ring-primary-fixed transition-all text-[16px] shadow-sm outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-outline-variant hover:text-on-surface transition-colors focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOff className="w-5 h-5" />
                    ) : (
                      <Eye className="w-5 h-5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Remember Me Options */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="rounded border-outline-variant bg-surface-container-low text-primary-container focus:ring-primary-container focus:ring-offset-background"
                  />
                  <span className="text-sm text-on-surface-variant font-medium">
                    Ingat saya 30 hari
                  </span>
                </label>
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-3 rounded-lg bg-error-container/40 border border-error/30 flex items-center justify-center">
                  <p className="text-error text-sm font-medium text-center">
                    {error}
                  </p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-primary-container to-primary-fixed text-on-primary-fixed font-bold py-3 px-4 rounded-[10px] hover:shadow-[0_0_20px_rgba(151,243,226,0.3)] transition-all active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? "Memproses..." : "Masuk ke Dashboard"}
              </button>

              {/* Divider */}
              <div className="relative flex items-center py-4">
                <div className="flex-grow border-t border-outline-variant"></div>
                <span className="flex-shrink-0 mx-4 text-sm text-outline font-medium">
                  atau
                </span>
                <div className="flex-grow border-t border-outline-variant"></div>
              </div>

              {/* Google SSO Button */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading}
                className="w-full bg-transparent border border-outline-variant text-on-surface font-medium py-3 px-4 rounded-[10px] hover:bg-surface-container transition-colors flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {googleLoading ? (
                  <Activity className="w-5 h-5 animate-spin text-primary-fixed" />
                ) : (
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M22.56 12.25C22.56 11.47 22.49 10.72 22.36 10H12V14.26H17.92C17.66 15.63 16.88 16.8 15.71 17.58V20.34H19.28C21.36 18.42 22.56 15.6 22.56 12.25Z"
                      fill="#4285F4"
                    ></path>
                    <path
                      d="M12 23C14.97 23 17.46 22.02 19.28 20.34L15.71 17.58C14.72 18.24 13.47 18.66 12 18.66C9.15 18.66 6.74 16.74 5.88 14.16H2.21V17.01C4.01 20.58 7.7 23 12 23Z"
                      fill="#34A853"
                    ></path>
                    <path
                      d="M5.88 14.16C5.66 13.51 5.54 12.78 5.54 12C5.54 11.22 5.66 10.49 5.88 9.84V6.99H2.21C1.47 8.47 1.05 10.18 1.05 12C1.05 13.82 1.47 15.53 2.21 17.01L5.88 14.16Z"
                      fill="#FBBC05"
                    ></path>
                    <path
                      d="M12 5.34C13.62 5.34 15.06 5.89 16.2 6.99L19.36 3.83C17.45 2.05 14.97 1 12 1C7.7 1 4.01 3.42 2.21 6.99L5.88 9.84C6.74 7.26 9.15 5.34 12 5.34Z"
                      fill="#EA4335"
                    ></path>
                  </svg>
                )}
                {googleLoading ? "Menghubungkan..." : "Google Workspace"}
              </button>

              <div className="text-center pt-2">
                <a
                  href="#"
                  className="text-sm text-on-surface-variant hover:text-primary-fixed underline decoration-primary-fixed/30 hover:decoration-primary-fixed transition-colors"
                >
                  Lupa kata sandi? Hubungi Super Admin
                </a>
              </div>
            </form>
          </div>
        </motion.div>

        {/* Footer */}
        <div className="flex justify-center lg:justify-end mt-12 pb-4">
          <span className="font-['JetBrains_Mono',monospace] text-[12px] text-outline">
            Hydrotix Admin v1.0.0 · © 2026
          </span>
        </div>
      </div>
    </div>
  );
}