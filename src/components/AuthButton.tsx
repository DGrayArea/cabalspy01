"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { LogOut, Loader2, User, ChevronRight, Settings, Shield, Wallet } from "lucide-react";
import { useTurnkey, AuthState, ClientState } from "@turnkey/react-wallet-kit";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { OnboardingModal } from "@/components/OnboardingModal";
import Link from "next/link";

export default function AuthButton() {
  const {
    user,
    turnkeyUser,
    turnkeySession,
    logout,
    connectWallet,
    login,
    setTurnkeyUser,
    setTurnkeySession,
    isLoading: authLoading,
  } = useAuth();

  const {
    handleLogin,
    fetchUser,
    getSession,
    wallets,
    authState,
    clientState,
  } = useTurnkey();

  const [onboardingCompleted, setOnboardingCompleted] = useState(false);

  const handleGoogleLogin = async () => {
    try {
      // Use Turnkey's handleLogin() which shows the auth modal
      // This will display Google OAuth option if configured in TurnkeyProvider
      await handleLogin();
    } catch (error) {
      console.error("Google login error:", error);
      alert(
        "Failed to initiate Google login. Please check console for details."
      );
    }
  };

  const handleTelegramLogin = async () => {
    try {
      // Initiate Telegram bot authentication flow
      // This will generate a token and redirect to the Telegram bot
      const response = await fetch("/api/auth/telegram/init");

      if (!response.ok) {
        throw new Error("Failed to initiate Telegram authentication");
      }

      const { botLink } = await response.json();

      // Open Telegram bot in a new tab
      // The bot will then send them back to the callback URL with auth data
      window.open(botLink, "_blank", "noopener,noreferrer");
    } catch (error) {
      console.error("Telegram login error:", error);
      alert(
        "Failed to initiate Telegram login. Please make sure:\n\n" +
          "1. Your Telegram bot is set up\n" +
          "2. TELEGRAM_BOT_TOKEN is configured in your environment\n" +
          "3. TELEGRAM_BOT_USERNAME is set (optional, defaults to 'your_bot_username')"
      );
    }
  };

  const handleDiscordLogin = async () => {
    try {
      const response = await fetch("/api/auth/discord/init");
      const data = await response.json();
      
      if (data.success && data.authUrl) {
        window.location.href = data.authUrl;
      } else {
        throw new Error("Failed to get Discord auth URL");
      }
    } catch (error) {
      console.error("Discord login error:", error);
      alert("Failed to initiate Discord login.");
    }
  };

  // useEffect must be called before any early returns (Rules of Hooks)
  useEffect(() => {
    const loadUserData = async () => {
      try {
        // Check if client is initialized and user is authenticated
        // authState values: Unauthenticated, Authenticating, Authenticated
        // clientState values: NotInitialized, Initializing, Initialized
        if (!fetchUser || !getSession) {
          console.log("fetchUser or getSession not available yet");
          return;
        }

        // Check if client is ready and user is authenticated using enum values
        const isReady = clientState === ClientState.Ready;
        const isAuthenticated = authState === AuthState.Authenticated;

        if (isReady && isAuthenticated) {
          const userData = await fetchUser();
          const sessionData = await getSession();
          // console.log("Turnkey user:", userData);
          // console.log("Turnkey session:", sessionData);

          // Store Turnkey user and session globally
          if (userData) {
            setTurnkeyUser(userData);

            // Check if onboarding has been completed for this user
            const onboardingKey = `onboarding_completed_${userData.userId}`;
            const hasCompletedOnboarding = localStorage.getItem(onboardingKey) === "true";
            
            // Check if user has an embedded Solana wallet
            const hasEmbeddedSolanaWallet = wallets?.some(
              (wallet) =>
                (wallet.source === "embedded" || !wallet.source) &&
                wallet.accounts?.some(
                  (acc) => acc.addressFormat === "ADDRESS_FORMAT_SOLANA"
                )
            );

            // If user has a wallet, mark onboarding as completed
            if (hasEmbeddedSolanaWallet) {
              setOnboardingCompleted(true);
              localStorage.setItem(onboardingKey, "true");
            } else {
              // If no wallet and onboarding not completed, show onboarding
              setOnboardingCompleted(hasCompletedOnboarding);
            }
          }
          if (sessionData) {
            setTurnkeySession(sessionData);
          }
        } else {
          // console.log("Turnkey not ready:", {
          //   authState,
          //   clientState,
          //   isReady,
          //   isAuthenticated,
          // });
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
    loadUserData();
  }, [
    fetchUser,
    getSession,
    authState,
    clientState,
    setTurnkeyUser,
    setTurnkeySession,
    wallets,
  ]);

  // Check if user is authenticated (either via custom auth or Turnkey)
  const isAuthenticated = user || turnkeyUser;

  // Use Turnkey user if available, otherwise use custom user
  const displayUser = isAuthenticated
    ? turnkeyUser
      ? {
          id: turnkeyUser.userId,
          name: turnkeyUser.userName,
          email: turnkeyUser.userEmail || turnkeyUser.userName,
          avatar: undefined,
          createdAt: turnkeyUser.createdAt
            ? new Date(parseInt(turnkeyUser.createdAt.seconds) * 1000)
            : new Date(),
        }
      : user!
    : null;

  // Show loading state while checking authentication
  const isCheckingAuth =
    authLoading ||
    clientState === ClientState.Loading ||
    clientState === undefined;

  if (isCheckingAuth) {
    return (
      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-panel border border-gray-700/50">
        <Loader2 className="w-5 h-5 text-gray-400 animate-spin" />
      </div>
    );
  }

  const handleOnboardingComplete = () => {
    if (turnkeyUser) {
      const onboardingKey = `onboarding_completed_${turnkeyUser.userId}`;
      localStorage.setItem(onboardingKey, "true");
      setOnboardingCompleted(true);
    }
  };

  // Check if user has an embedded Solana wallet
  const hasEmbeddedSolanaWallet = wallets?.some(
    (wallet) =>
      (wallet.source === "embedded" || !wallet.source) &&
      wallet.accounts?.some(
        (acc) => acc.addressFormat === "ADDRESS_FORMAT_SOLANA"
      )
  );

  // Show onboarding if authenticated, has Turnkey user, but no wallet and onboarding not completed
  const shouldShowOnboarding =
    isAuthenticated &&
    turnkeyUser &&
    authState === AuthState.Authenticated &&
    clientState === ClientState.Ready &&
    !hasEmbeddedSolanaWallet &&
    !onboardingCompleted;

  if (isAuthenticated && displayUser) {
    return (
      <>
        {shouldShowOnboarding && (
          <OnboardingModal onComplete={handleOnboardingComplete} />
        )}
        <Popover>
          <PopoverTrigger asChild>
            <button
              className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/5 border border-white/10 hover:border-primary/50 hover:bg-white/10 transition-all cursor-pointer shadow-lg overflow-hidden group active:scale-95"
              title={displayUser.name}
            >
              {(() => {
                const seed = displayUser.id || displayUser.name || "user";
                const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

                return (
                  <img
                    src={avatarUrl}
                    alt={displayUser.name}
                    className="w-full h-full object-cover transition-transform group-hover:scale-110"
                  />
                );
              })()}
            </button>
          </PopoverTrigger>
          <PopoverContent
            align="end"
            side="bottom"
            className="w-80 p-0 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden z-[100]"
          >
            <div className="relative">
              {/* Header/Banner */}
              <div className="h-20 bg-gradient-to-br from-primary/20 via-blue-500/10 to-purple-500/20" />

              <div className="px-5 pb-5">
                {/* Avatar */}
                <div className="relative -mt-10 mb-4">
                  {(() => {
                    const seed = displayUser.id || displayUser.name || "user";
                    const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffd5dc,ffdfbf`;

                    return (
                      <img
                        src={avatarUrl}
                        alt={displayUser.name}
                        className="w-20 h-20 rounded-2xl object-cover border-4 border-slate-900 bg-slate-800 shadow-xl"
                      />
                    );
                  })()}
                  {turnkeySession && (
                    <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 border-4 border-slate-900 rounded-full flex items-center justify-center shadow-lg" title="Authenticated">
                      <Shield className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>

                {/* User Info */}
                <div className="mb-6">
                  <h3 className="text-xl font-bold text-white truncate">
                    {displayUser.name}
                  </h3>
                  <p className="text-sm text-slate-400 truncate">
                    {displayUser.email}
                  </p>
                </div>

                {/* Menu Items */}
                <div className="space-y-1">
                  <Link
                    href="/profile"
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-primary" />
                      <span className="text-sm font-medium">My Profile</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-600 group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <Link
                    href="/portfolio"
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-all group"
                  >
                    <div className="flex items-center gap-3">
                      <Wallet className="w-4 h-4 text-green-400" />
                      <span className="text-sm font-medium">Wallet & Assets</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-600 group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <button className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/5 text-slate-300 hover:text-white transition-all group">
                    <div className="flex items-center gap-3">
                      <Settings className="w-4 h-4 text-slate-400" />
                      <span className="text-sm font-medium">Settings</span>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-600 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </div>

                <Separator className="my-4 bg-white/5" />

                {/* Logout Button */}
                <button
                  onClick={() => {
                    logout();
                    if (turnkeyUser) {
                      setTurnkeyUser(null);
                      setTurnkeySession(null);
                    }
                  }}
                  className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white transition-all font-bold text-sm active:scale-[0.98]"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          </PopoverContent>
        </Popover>
      </>
    );
  }

  return (
    <Link
      href="/auth"
      className="flex items-center gap-2 px-5 py-2.5 bg-white text-slate-900 rounded-xl font-bold hover:bg-slate-100 transition-all transform active:scale-95 shadow-lg shadow-white/5"
    >
      Sign In
    </Link>
  );
}
