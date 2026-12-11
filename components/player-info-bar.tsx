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

/**
 * Chess.com-style compact player bar placed directly above & below the board.
 */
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
        "w-full max-w-[min(94vw,560px)] mx-auto flex items-center justify-between gap-3 py-2 px-1",
        className,
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {/* Square Avatar with Disc */}
        <div className="shrink-0 w-9 h-9 rounded bg-[#262421] border border-white/10 flex items-center justify-center">
          <span
            className={cn(
              "w-5 h-5 rounded-full",
              color === "black"
                ? "bg-[#161616] border border-white/35"
                : color === "white"
                  ? "bg-[#f2f2f2] border border-black/20"
                  : "bg-[#555350]",
            )}
          />
        </div>

        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-white font-semibold text-sm sm:text-base leading-tight truncate">
              {name}
            </span>
            {statusText && (
              <span className="text-[#9b9995] text-xs truncate">
                {statusText}
              </span>
            )}
          </div>
          <span className="text-xs text-[#9b9995] capitalize">
            {color ? `${color} discs` : "Waiting..."}
          </span>
        </div>
      </div>

      {/* Chess.com-style score clock box */}
      <div
        className={cn(
          "shrink-0 min-w-[56px] px-3 py-1.5 rounded text-center font-mono font-bold text-lg sm:text-xl tabular-nums leading-none transition-colors",
          isTurn
            ? "bg-white text-[#262421]"
            : "bg-[#262421] text-[#b3b1ad] border border-white/[0.08]",
        )}
      >
        {score}
      </div>
    </div>
  );
}
