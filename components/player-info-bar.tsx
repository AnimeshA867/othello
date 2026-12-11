import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PlayerInfoBarProps {
  name: string;
  color: "black" | "white" | null;
  score: number;
  isTurn: boolean;
  statusText?: string;
  isOpponent?: boolean;
  className?: string;
}

export function PlayerInfoBar({
  name,
  color,
  score,
  isTurn,
  statusText,
  className,
}: PlayerInfoBarProps) {
  return (
    <div
      className={cn(
        "w-full flex items-center justify-between gap-3 px-3.5 py-2.5 sm:py-3 transition-colors duration-200",
        "bg-card/85 backdrop-blur-md rounded-xl border",
        isTurn
          ? "border-emerald-400/45 bg-emerald-500/[0.08] shadow-[0_0_20px_rgba(16,185,129,0.12)]"
          : "border-white/10",
        className,
      )}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <div
          className={cn(
            "relative shrink-0 w-7 h-7 sm:w-8 sm:h-8 rounded-full",
            color === "black"
              ? "bg-slate-950 ring-2 ring-white/35 shadow-md"
              : color === "white"
                ? "bg-slate-100 ring-2 ring-slate-300 shadow-md"
                : "bg-slate-700 ring-1 ring-slate-500",
          )}
        >
          {isTurn && (
            <span className="absolute -inset-1 rounded-full border-2 border-amber-300/70 animate-pulse" />
          )}
        </div>

        <div className="flex flex-col min-w-0 flex-1">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-foreground font-semibold text-sm sm:text-base leading-tight truncate">
              {name}
            </span>
            {isTurn && (
              <Badge className="bg-amber-400/20 text-amber-200 border border-amber-400/30 text-[10px] px-1.5 py-0 font-medium shrink-0">
                Turn
              </Badge>
            )}
          </div>
          {statusText && (
            <span className="text-muted-foreground text-xs mt-0.5 truncate animate-pulse">
              {statusText}
            </span>
          )}
        </div>
      </div>

      <span className="font-mono font-bold text-xl sm:text-2xl tabular-nums leading-none text-foreground shrink-0">
        {score}
      </span>
    </div>
  );
}
