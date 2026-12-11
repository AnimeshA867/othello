"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Copy, Lock } from "lucide-react";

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
    <div className="space-y-4 h-full overflow-y-auto pr-0.5">
      {/* Players & Score */}
      <Card className="bg-card/85 backdrop-blur-md border-white/10">
        <CardHeader className="pb-2.5">
          <CardTitle className="font-display text-base font-bold text-foreground">
            Match Standing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {/* Black Row */}
          <div
            className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition-colors ${
              currentPlayer === "black" && gameStatus !== "finished"
                ? "bg-emerald-500/10 border-emerald-400/35"
                : "bg-white/[0.03] border-white/[0.06]"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-5 w-5 rounded-full shrink-0 bg-slate-950 ring-1 ring-white/40 shadow" />
              <span className="text-sm font-medium text-foreground truncate">
                {blackLabel}
              </span>
              {currentPlayer === "black" && gameStatus !== "finished" && (
                <Badge className="bg-amber-400/20 text-amber-200 border border-amber-400/30 text-[10px] px-1.5 py-0 shrink-0">
                  {playerColor === "black" ? "Your Turn" : "Turn"}
                </Badge>
              )}
            </div>
            <span className="font-mono font-bold text-lg tabular-nums text-foreground shrink-0">
              {blackScore}
            </span>
          </div>

          {/* White Row */}
          <div
            className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition-colors ${
              currentPlayer === "white" && gameStatus !== "finished"
                ? "bg-emerald-500/10 border-emerald-400/35"
                : "bg-white/[0.03] border-white/[0.06]"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="h-5 w-5 rounded-full shrink-0 bg-slate-100 ring-1 ring-slate-300 shadow" />
              <span className="text-sm font-medium text-foreground truncate">
                {whiteLabel}
              </span>
              {currentPlayer === "white" && gameStatus !== "finished" && (
                <Badge className="bg-amber-400/20 text-amber-200 border border-amber-400/30 text-[10px] px-1.5 py-0 shrink-0">
                  {playerColor === "white" ? "Your Turn" : "Turn"}
                </Badge>
              )}
            </div>
            <span className="font-mono font-bold text-lg tabular-nums text-foreground shrink-0">
              {whiteScore}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* Room Code (Friend / Ranked) */}
      {roomId && onCopyRoomId && (
        <Card className="bg-card/85 backdrop-blur-md border-white/10">
          <CardContent className="p-3.5 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Room Code
              </p>
              <p className="font-mono text-base font-bold text-emerald-300 tracking-widest">
                {roomId}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onCopyRoomId}
              aria-label="Copy room code"
              className="min-h-[40px] border-white/15 bg-white/[0.04] hover:bg-white/10"
            >
              <Copy className="h-4 w-4 mr-1.5" />
              Copy
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Ranked ELO Card */}
      {gameMode === "ranked" && playerElo !== undefined && (
        <Card className="bg-card/85 backdrop-blur-md border-amber-400/20">
          <CardContent className="p-4 text-center">
            <p className="text-xs font-mono uppercase tracking-widest text-muted-foreground mb-1">
              Your ELO Rating
            </p>
            <p className="font-display text-3xl font-extrabold text-amber-300 tabular-nums">
              {playerElo}
            </p>
          </CardContent>
        </Card>
      )}

      {/* AI Difficulty Selector */}
      {gameMode === "ai" && onDifficultyChange && (
        <Card className="bg-card/85 backdrop-blur-md border-white/10">
          <CardHeader className="pb-2.5">
            <CardTitle className="font-display text-base font-bold text-foreground">
              AI Difficulty
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="grid grid-cols-3 gap-2">
              <Button
                type="button"
                variant={difficulty === "easy" ? "default" : "outline"}
                className={`min-h-[40px] text-xs font-semibold ${
                  difficulty === "easy"
                    ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950"
                    : "bg-transparent border-white/15 text-foreground hover:bg-white/10"
                }`}
                onClick={() => onDifficultyChange("easy")}
                disabled={gameHasStarted && gameStatus !== "finished"}
              >
                Easy
              </Button>
              <Button
                type="button"
                variant={difficulty === "medium" ? "default" : "outline"}
                className={`min-h-[40px] text-xs font-semibold ${
                  difficulty === "medium"
                    ? "bg-amber-400 hover:bg-amber-300 text-slate-950"
                    : "bg-transparent border-white/15 text-foreground hover:bg-white/10"
                }`}
                onClick={() => onDifficultyChange("medium")}
                disabled={gameHasStarted && gameStatus !== "finished"}
              >
                Medium
              </Button>
              <Button
                type="button"
                variant={difficulty === "hard" ? "default" : "outline"}
                className={`min-h-[40px] text-xs font-semibold ${
                  difficulty === "hard"
                    ? "bg-rose-500 hover:bg-rose-400 text-white"
                    : !isAuthenticated
                      ? "bg-transparent border-white/10 text-muted-foreground cursor-not-allowed"
                      : "bg-transparent border-white/15 text-foreground hover:bg-white/10"
                }`}
                onClick={() => onDifficultyChange("hard")}
                disabled={
                  (gameHasStarted && gameStatus !== "finished") ||
                  !isAuthenticated
                }
              >
                {!isAuthenticated && <Lock className="w-3 h-3 mr-1" />}
                Hard
              </Button>
            </div>
            {!isAuthenticated && (
              <p className="text-xs text-amber-300/90 text-center pt-1">
                Sign in to unlock Hard difficulty
              </p>
            )}
            {gameHasStarted && gameStatus !== "finished" && (
              <p className="text-xs text-muted-foreground text-center pt-1">
                Finish or resign to switch difficulty
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Game Controls */}
      <Card className="bg-card/85 backdrop-blur-md border-white/10">
        <CardHeader className="pb-2.5">
          <CardTitle className="font-display text-base font-bold text-foreground">
            Controls
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5">
          {onUndo && gameStatus === "playing" && (
            <Button
              type="button"
              variant="outline"
              className="w-full min-h-[44px] bg-white/[0.03] border-white/15 text-foreground hover:bg-white/10"
              onClick={onUndo}
              disabled={!canUndo || isAiThinking}
            >
              Undo Move
              {undosRemaining !== undefined && (
                <span className="ml-2 text-xs text-muted-foreground">
                  ({undosRemaining} left)
                </span>
              )}
            </Button>
          )}

          {onDraw && gameStatus === "playing" && (
            <Button
              type="button"
              variant="outline"
              className="w-full min-h-[44px] bg-white/[0.03] border-white/15 text-foreground hover:bg-white/10"
              onClick={onDraw}
            >
              Offer Draw
            </Button>
          )}

          {gameStatus !== "finished" && onResign && (
            <Button
              type="button"
              variant="destructive"
              className="w-full min-h-[44px]"
              onClick={onResign}
              disabled={isAiThinking}
            >
              {showAbandon ? "Abandon Match" : "Resign"}
            </Button>
          )}

          {gameStatus === "finished" && onRestart && (
            <Button
              type="button"
              onClick={onRestart}
              className="w-full min-h-[44px] bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold"
            >
              Play Again
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
