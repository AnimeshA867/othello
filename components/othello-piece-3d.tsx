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
          "relative w-full h-full preserve-3d transition-transform duration-350 ease-out",
          isFlipping && "scale-105",
        )}
        style={{
          transform: isWhite
            ? "rotateY(180deg) translateZ(0)"
            : "rotateY(0deg) translateZ(0)",
        }}
      >
        {/* Black Face */}
        <div
          className={cn(
            "absolute inset-0 rounded-full backface-hidden",
            "bg-gradient-to-b from-[#333333] via-[#1c1c1c] to-[#111111]",
            "shadow-[0_2px_4px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.2)]",
            "border border-black/80",
          )}
        />

        {/* White Face */}
        <div
          className={cn(
            "absolute inset-0 rounded-full backface-hidden",
            "bg-gradient-to-b from-[#ffffff] via-[#f2f2f2] to-[#dcdcdc]",
            "shadow-[0_2px_4px_rgba(0,0,0,0.35),inset_0_-1px_2px_rgba(0,0,0,0.12)]",
            "border border-black/15",
          )}
          style={{ transform: "rotateY(180deg)" }}
        />
      </div>
    </div>
  );
});

export const OthelloPiece2D = OthelloPiece3D;
