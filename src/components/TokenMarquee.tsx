"use client";

import { useState, useEffect } from "react";
import { TokenData } from "@/types/token";
import { formatCurrency, formatPercentCompact } from "@/utils/format";
import { TrendingUp, TrendingDown } from "lucide-react";
import Image from "next/image";
import { getPlatformLogo, getPlatformIcon, getPlatformName } from "@/utils/platformLogos";
import { aiPlatformDetector } from "@/services/ai-platform-detector";

interface TokenMarqueeProps {
  tokens: TokenData[];
  speed?: "slow" | "normal" | "fast";
}

export function TokenMarquee({ tokens, speed = "normal" }: TokenMarqueeProps) {
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set());
  const [platformLogoErrors, setPlatformLogoErrors] = useState<Set<string>>(new Set());

  // Duplicate tokens for seamless loop
  const duplicatedTokens = [...tokens, ...tokens];

  // Speed configuration
  const speedConfig = {
    slow: "60s",
    normal: "40s",
    fast: "25s",
  };

  const animationDuration = speedConfig[speed];

  // Inject marquee animation styles
  useEffect(() => {
    const styleId = "token-marquee-animation";
    if (!document.getElementById(styleId)) {
      const style = document.createElement("style");
      style.id = styleId;
      style.textContent = `
        @keyframes tokenMarquee {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const handleImageError = (tokenId: string) => {
    setImageErrors((prev) => new Set(prev).add(tokenId));
  };

  const handlePlatformLogoError = (tokenId: string) => {
    setPlatformLogoErrors((prev) => new Set(prev).add(tokenId));
  };

  if (tokens.length === 0) {
    return null;
  }

  return (
    <div className="relative w-full bg-panel/50 border-y border-gray-800/50 py-3 overflow-hidden">
      <div
        className="flex gap-3"
        style={{
          animation: `tokenMarquee ${animationDuration} linear infinite`,
          willChange: "transform",
          width: "max-content",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.animationPlayState = "paused";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.animationPlayState = "running";
        }}
      >
        {duplicatedTokens.map((token, index) => {
            const hasImageError = imageErrors.has(token.id);

            // Consistent price change logic
            const priceChange = (() => {
              if (token.priceChange24h !== undefined) return token.priceChange24h;

              // Fallback to percentages array
              if (Array.isArray(token.percentages) && token.percentages.length > 0) {
                // If we have 5 slots, index 4 is usually 24h
                if (token.percentages.length >= 5 && token.percentages[4] !== undefined) {
                  return token.percentages[4];
                }
                // Otherwise use the last available slot
                return token.percentages[token.percentages.length - 1];
              }

              return 0;
            })();

            const isPositive = priceChange >= 0;

            // Get platform info using AI detector
            const platform = aiPlatformDetector.detectPlatform({
              id: token.id,
              name: token.name,
              symbol: token.symbol,
              image: token.image,
              source: (token as any).source,
              protocol: (token as any).protocol,
              chain: token.chain,
              raydiumPool: (token as any).raydiumPool,
            });
            const platformLogo = getPlatformLogo(platform);
            const platformIcon = getPlatformIcon(platform);
            const platformName = getPlatformName(platform);
            const hasPlatformLogoError = platformLogoErrors.has(token.id);

            return (
              <div
                key={`${token.id}-${index}`}
                className="flex items-center gap-3 px-4 py-2 bg-panel-elev/50 rounded-lg border border-gray-700/30 hover:border-primary/50 transition-all min-w-[240px] sm:min-w-[280px] flex-shrink-0"
              >
                {/* Token Image/Icon */}
                {token.image && !hasImageError ? (
                  <div className="relative w-10 h-10 flex-shrink-0">
                    <div className="w-10 h-10 rounded-full overflow-hidden">
                      <Image
                        src={token.image}
                        alt={token.symbol}
                        width={40}
                        height={40}
                        className="w-full h-full object-cover"
                        onError={() => handleImageError(token.id)}
                        unoptimized
                      />
                    </div>
                    {/* Platform logo overlay - bottom right */}
                    {platformLogo && !hasPlatformLogoError ? (
                      <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-panel rounded-full border-2 border-panel flex items-center justify-center overflow-hidden">
                        <img
                          src={platformLogo}
                          alt={platformName}
                          className="w-full h-full object-cover"
                          onError={() => handlePlatformLogoError(token.id)}
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-panel rounded-full border-2 border-panel flex items-center justify-center text-[8px]">
                        {platformIcon}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="relative w-10 h-10 flex-shrink-0">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-800 to-slate-900 border border-white/10 flex items-center justify-center">
                      <div className="text-[10px] font-bold text-slate-500 tracking-tighter opacity-70">
                        {token.symbol?.slice(0, 3).toUpperCase() || "TKN"}
                      </div>
                    </div>
                    {/* Platform logo overlay - bottom right */}
                    {platformLogo && !hasPlatformLogoError ? (
                      <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-panel rounded-full border-2 border-panel flex items-center justify-center overflow-hidden">
                        <img
                          src={platformLogo}
                          alt={platformName}
                          className="w-full h-full object-cover"
                          onError={() => handlePlatformLogoError(token.id)}
                          loading="lazy"
                        />
                      </div>
                    ) : (
                      <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-panel rounded-full border-2 border-panel flex items-center justify-center text-[8px]">
                        {platformIcon}
                      </div>
                    )}
                  </div>
                )}

                {/* Token Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-white truncate">
                      {token.symbol}
                    </span>
                    <span className="text-xs text-gray-400 truncate">
                      {token.name}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs font-medium text-gray-300">
                      {formatCurrency(token.marketCap)}
                    </span>
                    <div
                      className={`flex items-center gap-0.5 text-xs font-semibold ${
                        isPositive ? "text-green-400" : "text-red-400"
                      }`}
                    >
                      {isPositive ? (
                        <TrendingUp className="w-3 h-3" />
                      ) : (
                        <TrendingDown className="w-3 h-3" />
                      )}
                      <span>{formatPercentCompact(Math.abs(priceChange), false)}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
