"use client";

import { Button } from "@/components/ui/button";
import { Copy, Lock, Flag, RotateCcw, Handshake, Undo2 } from "lucide-react";

interface GameSidebarProps {
  currentPlayer: "black" | "white";
  playerColor?: "black" | "white" | null;
  blackScore: number;
  whiteScore: number;
  playerName?: string;
  opponentName: string;
  opponentRank?: number;
  gameStatus: "playing" | "finished";
  gameMode: string;
  onResign?: () => void;
  onUndo?: () => void;
  canUndo?: boolean;
  isAiThinking?: boolean;
  onDraw?: () => void;
  onRestart?: () => void;
  difficulty?: "easy" | "medium" | "hard";
  onDifficultyChange?: (difficulty: "easy" | "medium" | "hard") => void;
  roomId?: string;
  onCopyRoomId?: () => void;
  onJoinRoom?: (roomId: string) => void;
  playerElo?: number;
  isAuthenticated?: boolean;
  showAbandon?: boolean;
  undosRemaining?: number;
  gameHasStarted?: boolean;
}

/**
 * Single unified Chess.com-style right panel.
 */
export function GameSidebar({
  currentPlayer,
  playerColor = null,
  blackScore,
  whiteScore,
  playerName,
  opponentName,
  gameStatus,
  gameMode,
  onResign,
  onUndo,
  onRestart,
  canUndo = false,
  isAiThinking = false,
  onDraw,
  difficulty,
  onDifficultyChange,
  roomId,
  onCopyRoomId,
  playerElo,
  isAuthenticated = true,
  showAbandon = false,
  undosRemaining,
  gameHasStarted = false,
}: GameSidebarProps) {
  const blackLabel =
    playerColor === null
      ? "Waiting..."
      : playerColor === "black"
        ? playerName || "You"
        : opponentName;

  const whiteLabel =
    playerColor === null
      ? "Opponent"
      : playerColor === "white"
        ? playerName || "You"
        : opponentName;

  return (
    <div className="bg-[#262421] rounded-lg border border-white/[0.08] flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-white/[0.08] flex items-center justify-between">
        <span className="text-sm font-semibold text-white capitalize">
          {gameMode === "ai"
            ? `Play vs Bot (${difficulty || "medium"})`
            : gameMode === "ranked"
              ? "Ranked Match"
              : "Friend Match"}
        </span>
        {gameMode === "ranked" && playerElo !== undefined && (
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-[#3c3a37] text-[#e0dfdd]">
            {playerElo} ELO
          </span>
        )}
      </div>

      {/* Score Summary */}
      <div className="p-4 border-b border-white/[0.08] space-y-2">
        <div
          className={`flex items-center justify-between px-3 py-2 rounded ${
            currentPlayer === "black" && gameStatus !== "finished"
              ? "bg-white/[0.08]"
              : "bg-transparent"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-4 h-4 rounded-full bg-[#161616] border border-white/40 shrink-0" />
            <span className="text-sm font-medium text-white truncate">
              {blackLabel}
            </span>
          </div>
          <span className="font-mono font-bold text-base tabular-nums text-white">
            {blackScore}
          </span>
        </div>

        <div
          className={`flex items-center justify-between px-3 py-2 rounded ${
            currentPlayer === "white" && gameStatus !== "finished"
              ? "bg-white/[0.08]"
              : "bg-transparent"
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-4 h-4 rounded-full bg-[#f2f2f2] border border-black/20 shrink-0" />
            <span className="text-sm font-medium text-white truncate">
              {whiteLabel}
            </span>
          </div>
          <span className="font-mono font-bold text-base tabular-nums text-white">
            {whiteScore}
          </span>
        </div>
      </div>

      {/* Room Code */}
      {roomId && onCopyRoomId && (
        <div className="px-4 py-3 border-b border-white/[0.08] flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#9b9995]">
              Room Code
            </p>
            <p className="font-mono text-sm font-bold text-white tracking-widest">
              {roomId}
            </p>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onCopyRoomId}
            aria-label="Copy room code"
            className="min-h-[36px] bg-[#3c3a37] hover:bg-[#494743] text-white"
          >
            <Copy className="h-3.5 w-3.5 mr-1.5" />
            Copy
          </Button>
        </div>
      )}

      {/* AI Difficulty */}
      {gameMode === "ai" && onDifficultyChange && (
        <div className="p-4 border-b border-white/[0.08] space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#9b9995]">
            Bot Strength
          </p>
          <div className="grid grid-cols-3 gap-1.5">
            {(["easy", "medium", "hard"] as const).map((level) => {
              const isLocked = level === "hard" && !isAuthenticated;
              const isActive = difficulty === level;
              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => onDifficultyChange(level)}
                  disabled={
                    (gameHasStarted && gameStatus !== "finished") || isLocked
                  }
                  className={`min-h-[38px] rounded text-xs font-semibold capitalize flex items-center justify-center gap-1 transition-colors ${
                    isActive
                      ? "bg-[#81b64c] text-white"
                      : isLocked
                        ? "bg-[#302e2b] text-[#6d6b67] cursor-not-allowed"
                        : "bg-[#3c3a37] text-[#e0dfdd] hover:bg-[#494743] disabled:opacity-50"
                  }`}
                >
                  {isLocked && <Lock className="w-3 h-3" />}
                  {level}
                </button>
              );
            })}
          </div>
          {!isAuthenticated && (
            <p className="text-xs text-[#9b9995]">
              Log in to unlock Hard difficulty.
            </p>
          )}
        </div>
      )}

      {/* Action Controls */}
      <div className="p-4 space-y-2">
        {gameStatus === "finished" && onRestart && (
          <button
            type="button"
            onClick={onRestart}
            className="w-full min-h-[44px] rounded-md font-semibold text-sm flex items-center justify-center gap-2 btn-tactile-primary"
          >
            <RotateCcw className="w-4 h-4" />
            New Game
          </button>
        )}

        {onUndo && gameStatus === "playing" && (
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo || isAiThinking}
            className="w-full min-h-[42px] rounded-md font-medium text-sm flex items-center justify-center gap-2 btn-tactile-secondary disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Undo2 className="w-4 h-4" />
            Takeback
            {undosRemaining !== undefined && (
              <span className="text-xs text-[#9b9995]">({undosRemaining})</span>
            )}
          </button>
        )}

        <div className="grid grid-cols-2 gap-2">
          {onDraw && gameStatus === "playing" && (
            <button
              type="button"
              onClick={onDraw}
              className="min-h-[40px] rounded-md text-xs font-medium flex items-center justify-center gap-1.5 bg-[#3c3a37] hover:bg-[#494743] text-[#e0dfdd] transition-colors"
            >
              <Handshake className="w-3.5 h-3.5" />
              Draw
            </button>
          )}

          {gameStatus !== "finished" && onResign && (
            <button
              type="button"
              onClick={onResign}
              disabled={isAiThinking}
              className={`min-h-[40px] rounded-md text-xs font-medium flex items-center justify-center gap-1.5 bg-[#3c3a37] hover:bg-[#d94c4c] text-[#e0dfdd] hover:text-white transition-colors disabled:opacity-45 ${
                onDraw ? "" : "col-span-2"
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              {showAbandon ? "Abort" : "Resign"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
