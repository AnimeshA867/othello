"use client";

import { memo } from "react";
import { cn } from "@/lib/utils";
import type { PlayerColor } from "@/lib/othello-game";

interface OthelloPiece3DProps {
  color: PlayerColor;
  isFlipping?: boolean;
  flipDirection?: "toWhite" | "toBlack";
  size?: number;
  className?: string;
}

/**
 * Hardware-accelerated tactile 3D Othello disc using CSS preserve-3d.
 * Smooth 60fps flip animation on mobile & desktop without WebGL context limits.
 */
export const OthelloPiece3D = memo(function OthelloPiece3D({
  color,
  isFlipping = false,
  className = "",
}: OthelloPiece3DProps) {
  const isWhite = color === "white";

  return (
    <div
      className={cn(
        "relative w-full h-full aspect-square perspective-disc select-none",
        className,
      )}
    >
      <div
        className={cn(
          "relative w-full h-full preserve-3d transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isFlipping && "scale-110",
        )}
        style={{
          transform: isWhite
            ? "rotateY(180deg) translateZ(0)"
            : "rotateY(0deg) translateZ(0)",
        }}
      >
        {/* Obsidian Black Face (front, 0deg) */}
        <div
          className={cn(
            "absolute inset-0 rounded-full backface-hidden",
            "bg-[radial-gradient(circle_at_32%_28%,#475569_0%,#1e293b_28%,#090d14_72%,#020408_100%)]",
            "shadow-[0_4px_10px_rgba(0,0,0,0.65),inset_0_1px_1.5px_rgba(255,255,255,0.28),inset_0_-2px_4px_rgba(0,0,0,0.85)]",
            "ring-1 ring-white/15",
          )}
        >
          {/* Inner tournament lathe ring */}
          <div className="absolute inset-[16%] rounded-full border border-white/[0.08] pointer-events-none" />
        </div>

        {/* Ivory Pearl Face (back, 180deg) */}
        <div
          className={cn(
            "absolute inset-0 rounded-full backface-hidden",
            "bg-[radial-gradient(circle_at_32%_26%,#ffffff_0%,#f8fafc_40%,#e2e8f0_78%,#cbd5e1_100%)]",
            "shadow-[0_4px_10px_rgba(0,0,0,0.5),inset_0_1.5px_2px_rgba(255,255,255,0.95),inset_0_-2px_4px_rgba(100,116,139,0.4)]",
            "ring-1 ring-slate-300/80",
          )}
          style={{ transform: "rotateY(180deg)" }}
        >
          {/* Inner tournament lathe ring */}
          <div className="absolute inset-[16%] rounded-full border border-slate-400/25 pointer-events-none" />
        </div>
      </div>
    </div>
  );
});

export const OthelloPiece2D = OthelloPiece3D;
