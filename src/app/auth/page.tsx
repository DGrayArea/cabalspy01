"use client";

import { useEffect, Suspense } from "react";
import { useAuth } from "@/context/AuthContext";
import { useTurnkey, ClientState } from "@turnkey/react-wallet-kit";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Loader2,
  Shield,
  Zap,
  Smartphone,
  MessageCircle,
  ArrowRight,
  ChevronLeft,
  Lock
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

function AuthContent() {
  const {
    user,
    turnkeyUser,
  } = useAuth();

  const {
    handleLogin,
    clientState,
  } = useTurnkey();

  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = searchParams.get("returnTo") || "/";

  // Redirect if already authenticated
  useEffect(() => {
    if (user || turnkeyUser) {
      router.push(returnTo);
    }
  }, [user, turnkeyUser, router, returnTo]);

  const handleGoogleLogin = async () => {
    try {
      await handleLogin();
    } catch (error) {
      console.error("Google login error:", error);
    }
  };

  const handleTelegramLogin = async () => {
    try {
      const response = await fetch("/api/auth/telegram/init");
      if (!response.ok) throw new Error("Failed to initiate Telegram authentication");
      const { botLink } = await response.json();
      window.open(botLink, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error("Telegram login error:", error);
    }
  };

  const handleDiscordLogin = async () => {
    try {
      const response = await fetch("/api/auth/discord/init");
      const data = await response.json();
      if (data.success && data.authUrl) {
        window.location.href = data.authUrl;
      }
    } catch (error) {
      console.error("Discord login error:", error);
    }
  };

  const isInitialLoading = clientState === ClientState.Loading || clientState === undefined;

  return (
    <div className="min-h-screen bg-app flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[120px] rounded-full" />
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Back to Home */}
        <Link
          href="/"
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-8 group w-fit"
        >
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Back to Pulse</span>
        </Link>

        {/* Logo & Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-white/5 border border-white/10 mb-6 shadow-2xl">
            <Image
              src="/logo.jpg"
              alt="Cabalspy Logo"
              width={48}
              height={48}
              className="rounded-full shadow-inner"
            />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white mb-3">
            Welcome to <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">Cabalspy</span>
          </h1>
          <p className="text-slate-400">
            Securely access the most advanced real-time token pulse.
          </p>
        </div>

        {/* Auth Card */}
        <div className="glass-card rounded-3xl p-8 border border-white/5 shadow-[0_0_50px_-12px_rgba(34,211,238,0.15)]">
          <div className="space-y-4">
            <button
              onClick={handleGoogleLogin}
              disabled={isInitialLoading}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-white text-slate-900 rounded-2xl font-bold hover:bg-slate-100 transition-all transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Continue with Google
              <ArrowRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
            </button>

            <button
              onClick={handleTelegramLogin}
              disabled={isInitialLoading}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-[#229ED9] text-white rounded-2xl font-bold hover:bg-[#1c80b0] transition-all transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <Smartphone className="w-5 h-5" />
              Continue with Telegram
              <ArrowRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
            </button>

            <button
              onClick={handleDiscordLogin}
              disabled={isInitialLoading}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-[#5865F2] text-white rounded-2xl font-bold hover:bg-[#4752C4] transition-all transform active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              <MessageCircle className="w-5 h-5" />
              Continue with Discord
              <ArrowRight className="w-4 h-4 ml-auto opacity-0 group-hover:opacity-100 transition-all -translate-x-2 group-hover:translate-x-0" />
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <div className="flex items-center justify-center gap-4 text-xs text-slate-500 font-medium uppercase tracking-widest">
              <span className="flex items-center gap-1.5"><Shield className="w-3 h-3" /> Secure</span>
              <span className="flex items-center gap-1.5"><Lock className="w-3 h-3" /> Encrypted</span>
              <span className="flex items-center gap-1.5"><Zap className="w-3 h-3" /> Instant</span>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center text-sm text-slate-500">
          By continuing, you agree to Cabalspy&apos;s <br />
          <a href="#" className="underline hover:text-slate-300">Terms of Service</a> and <a href="#" className="underline hover:text-slate-300">Privacy Policy</a>.
        </div>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-app flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
      </div>
    }>
      <AuthContent />
    </Suspense>
  );
}
