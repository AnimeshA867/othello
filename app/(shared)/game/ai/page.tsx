"use client";

import { OthelloBoard } from "@/components/othello-board";
import { GameSidebar } from "@/components/game-sidebar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, RotateCcw, Settings, Play } from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useRef, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useOthelloGame } from "@/hooks/use-othello-game";
import { useToast } from "@/hooks/use-toast";
import type { Difficulty } from "@/lib/othello-game";
import { useUser } from "@stackframe/stack";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import {
  setShowResignDialog,
  setShowSettingsDialog,
} from "@/lib/redux/slices/uiSlice";
import { setDifficulty, setGameMode } from "@/lib/redux/slices/gameSlice";
import {
  incrementGameStats,
  completeTutorial,
} from "@/lib/redux/slices/userSlice";
import { TutorialDialog } from "@/components/tutorial-dialog";
import { PlayerInfoBar } from "@/components/player-info-bar";

function getRandomColor(): "black" | "white" {
  return Math.random() < 0.5 ? "black" : "white";
}

export default function AIGamePage() {
  const dispatch = useAppDispatch();
  const currentDifficulty = useAppSelector(
    (state: any) => state.game.difficulty
  );
  const showResignDialog = useAppSelector(
    (state: any) => state.ui.showResignDialog
  );
  const showSettingsDialog = useAppSelector(
    (state: any) => state.ui.showSettingsDialog
  );
  const hasCompletedTutorial = useAppSelector(
    (state: any) => state.user.hasCompletedTutorial
  );
  const { toast } = useToast();
  const user = useUser();
  const gameStartTimeRef = useRef<number>(Date.now());
  const gameRecordedRef = useRef<boolean>(false);
  const gameOverDialogShownRef = useRef<boolean>(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [isGameEnding, setIsGameEnding] = useState(false);
  const [showGameOverModal, setShowGameOverModal] = useState(false);
  // Deterministic initial state for SSR to prevent React hydration mismatch
  const [playerColor, setPlayerColor] = useState<"black" | "white">("black");

  useEffect(() => {
    setPlayerColor(getRandomColor());
  }, []);

  const {
    gameState,
    isAiThinking,
    gameStarted,
    makeMove,
    startGame,
    restartGame,
    resignGame,
    changeDifficulty,
    undoMove,
  } = useOthelloGame("ai", currentDifficulty, playerColor);

  const aiColor = playerColor === "black" ? "white" : "black";

  // Show tutorial for new users
  useEffect(() => {
    if (!hasCompletedTutorial) {
      // Small delay to let the page render first
      const timer = setTimeout(() => {
        setShowTutorial(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [hasCompletedTutorial]);

  // Set game mode and initialize difficulty on mount
  useEffect(() => {
    dispatch(setGameMode("ai"));
    if (!currentDifficulty) {
      dispatch(setDifficulty("easy"));
    }
  }, [dispatch, currentDifficulty]);

  // Record game result & show Game Over modal for both guests and signed-in users
  useEffect(() => {
    if (
      gameState.isGameOver &&
      !gameOverDialogShownRef.current
    ) {
      gameOverDialogShownRef.current = true;
      setIsGameEnding(true);
      setShowGameOverModal(true);

      const winner = gameState.winner;
      const playerWon = winner === playerColor;
      const isDraw = winner === "draw";

      if (!user || gameRecordedRef.current) {
        return;
      }
      gameRecordedRef.current = true;

      const duration = Math.floor(
        (Date.now() - gameStartTimeRef.current) / 1000
      );

      // Increment game stats in Redux
      dispatch(
        incrementGameStats({
          won: playerWon,
          draw: isDraw,
          mode: "ai",
        })
      );

      // Record the game result
      fetch("/api/games/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "ai",
          won: playerWon,
          draw: isDraw,
          score:
            playerColor === "black"
              ? gameState.blackScore
              : gameState.whiteScore,
          opponentScore:
            playerColor === "black"
              ? gameState.whiteScore
              : gameState.blackScore,
          duration,
          difficulty: currentDifficulty,
        }),
      })
        .then(() => {
          // Check for achievement unlocks
          return fetch("/api/achievements", {
            method: "POST",
          });
        })
        .then((res) => res.json())
        .then((data) => {
          // Show achievement notifications
          if (data.newlyUnlocked && data.newlyUnlocked.length > 0) {
            data.newlyUnlocked.forEach((achievement: any) => {
              toast({
                title: "🏆 Achievement Unlocked!",
                description: `${achievement.achievement.name}: ${achievement.achievement.description}`,
                duration: 5000,
              });
            });
          }
        })
        .catch(console.error);

      gameRecordedRef.current = true;

      // Show toast
      if (isDraw) {
        toast({
          title: "Game Over",
          description: "It's a draw! Well played!",
        });
      } else if (playerWon) {
        toast({
          title: "You Win!",
          description: "Congratulations! You beat the AI!",
        });
      } else {
        toast({
          title: "Game Over",
          description: "AI wins this round. Try again!",
        });
      }
    }
  }, [
    gameState.isGameOver,
    gameState.winner,
    gameState.blackScore,
    gameState.whiteScore,
    toast,
    user,
    currentDifficulty,
    dispatch,
    playerColor,
  ]);

  const handleMove = async (row: number, col: number) => {
    return await makeMove(row, col);
  };

  const handleStartGame = useCallback(() => {
    startGame();
    gameStartTimeRef.current = Date.now();
    toast({
      title: `Game Started`,
      description: `You are playing as ${playerColor}. Good luck!`,
    });
  }, [startGame, playerColor, toast]);

  const handleRestart = useCallback(() => {
    const newColor = getRandomColor();
    setPlayerColor(newColor);
    restartGame(undefined, newColor);
    gameStartTimeRef.current = Date.now();
    gameRecordedRef.current = false;
    gameOverDialogShownRef.current = false;
    setIsGameEnding(false);
    toast({
      title: "New Game",
      description: `Starting fresh game against AI. You are ${newColor}.`,
    });
  }, [restartGame, toast]);

  const handleResign = () => {
    dispatch(setShowResignDialog(true));
  };

  const confirmResign = () => {
    setIsGameEnding(true);
    resignGame();
    dispatch(setShowResignDialog(false));
    toast({
      title: "Game Resigned",
      description: "You can start a new game anytime!",
    });
  };

  const handleTutorialComplete = () => {
    dispatch(completeTutorial());
    setShowTutorial(false);
    toast({
      title: "Tutorial Complete!",
      description: "You're ready to play. Good luck!",
    });
  };

  const handleTutorialSkip = () => {
    dispatch(completeTutorial());
    setShowTutorial(false);
    toast({
      title: "Tutorial Skipped",
      description: "You can review the rules in 'How to Play' anytime",
    });
  };

  const handleDifficultyChange = (newDifficulty: Difficulty) => {
    // Restrict hard difficulty for non-authenticated users
    if (newDifficulty === "hard" && !user) {
      toast({
        title: "Login Required",
        description: "Please sign in to play on hard difficulty",
        variant: "destructive",
      });
      return;
    }

    // Block difficulty change if game has started and is not over
    if (gameStarted && !gameState.isGameOver) {
      toast({
        title: "Cannot Change Difficulty",
        description: "Resign or finish the current game first",
        variant: "destructive",
      });
      return;
    }

    dispatch(setDifficulty(newDifficulty));
    changeDifficulty(newDifficulty);
    gameStartTimeRef.current = Date.now();
    gameRecordedRef.current = false;
    toast({
      title: "Difficulty Changed",
      description: `AI difficulty set to ${newDifficulty}`,
    });
  };

  const handleUndo = () => {
    const success = undoMove();
    if (success) {
      toast({
        title: "Move Undone",
        description: "Previous move has been undone",
      });
    } else {
      toast({
        title: "Cannot Undo",
        description: "No moves to undo",
        variant: "destructive",
      });
    }
  };

  const getDifficultyColor = (difficulty: Difficulty) => {
    switch (difficulty) {
      case "easy":
        return "text-green-400";
      case "medium":
        return "text-yellow-400";
      case "hard":
        return "text-red-400";
      default:
        return "text-gray-400";
    }
  };

  // Determine if the board should be interactive
  const isBoardDisabled =
    gameState.isGameOver || isAiThinking || isGameEnding || !gameStarted;

  // Check if current turn is the player's turn
  const isPlayerTurn = gameState.currentPlayer === playerColor;

  return (
    <div className="min-h-[100dvh] bg-[#302e2b] relative">
      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row min-h-[100dvh] relative z-10">
        {/* Main Game Area (Chess.com board-centric stack) */}
        <div className="flex-1 flex flex-col items-center justify-center p-3 sm:p-6">
          <div className="w-full max-w-[560px]">
            {/* Compact Top Bar */}
            <div className="flex items-center justify-between mb-2">
              <Link href="/">
                <Button
                  variant="ghost"
                  size="sm"
                  className="min-h-[40px] text-[#c3c2c0] hover:text-white hover:bg-white/[0.08]"
                >
                  <ArrowLeft className="w-4 h-4 mr-1.5" />
                  Home
                </Button>
              </Link>
              <h1 className="text-sm font-semibold text-[#c3c2c0] capitalize">
                vs Bot ({currentDifficulty})
              </h1>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Game settings"
                  onClick={() => dispatch(setShowSettingsDialog(true))}
                  className="h-10 w-10 text-[#c3c2c0] hover:text-white hover:bg-white/[0.08]"
                >
                  <Settings className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Restart game"
                  onClick={() => {
                    setShowGameOverModal(false);
                    handleRestart();
                  }}
                  className="h-10 w-10 text-[#c3c2c0] hover:text-white hover:bg-white/[0.08]"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
              </div>
            </div>

            {/* Opponent Player Bar (above board on all viewports) */}
            <PlayerInfoBar
              name={`Bot (${currentDifficulty})`}
              color={aiColor}
              score={aiColor === "black" ? gameState.blackScore : gameState.whiteScore}
              isTurn={gameStarted && !gameState.isGameOver && gameState.currentPlayer === aiColor}
              statusText={isAiThinking ? "Thinking..." : undefined}
              isOpponent
            />

            {/* Start Game Overlay */}
            {!gameStarted && !gameState.isGameOver && (
              <div className="relative">
                <OthelloBoard
                  board={gameState.board}
                  validMoves={[]}
                  lastMove={gameState.lastMove}
                  currentPlayer={gameState.currentPlayer}
                  onMove={handleMove}
                  disabled={true}
                  isAiThinking={false}
                />
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center gap-4">
                  <div className="text-center">
                    <p className="text-white text-lg font-semibold mb-1">
                      You are playing as
                    </p>
                    <div className="flex items-center justify-center gap-3 mb-4">
                      <div
                        className={`w-8 h-8 rounded-full ${
                          playerColor === "black" ? "bg-black border-2 border-gray-300" : "bg-white"
                        }`}
                        style={{
                          boxShadow:
                            playerColor === "black"
                              ? "0 4px 8px rgba(0, 0, 0, 0.5), inset 0 1px 2px rgba(255, 255, 255, 0.1)"
                              : "0 4px 8px rgba(0, 0, 0, 0.2), inset 0 1px 2px rgba(0, 0, 0, 0.1)",
                        }}
                      />
                      <span className="text-white text-xl font-bold capitalize">
                        {playerColor}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mb-6">
                      {playerColor === "black"
                        ? "You go first!"
                        : "AI (Black) will go first"}
                    </p>
                  </div>
                  <Button
                    onClick={handleStartGame}
                    className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg font-semibold transition-all duration-300 transform hover:scale-105"
                  >
                    <Play className="w-5 h-5 mr-2" />
                    Start Game
                  </Button>
                </div>
              </div>
            )}

            {/* Active Game Board */}
            {(gameStarted || gameState.isGameOver) && (
              <OthelloBoard
                board={gameState.board}
                validMoves={
                  gameState.isGameOver || isAiThinking || isGameEnding || !isPlayerTurn
                    ? []
                    : gameState.validMoves
                }
                lastMove={gameState.lastMove}
                currentPlayer={gameState.currentPlayer}
                onMove={handleMove}
                disabled={isBoardDisabled || !isPlayerTurn}
                isAiThinking={isAiThinking}
              />
            )}

            {/* Your Player Bar (below board on all viewports) */}
            <PlayerInfoBar
              name={user?.displayName || user?.primaryEmail?.split("@")[0] || "You"}
              color={playerColor}
              score={playerColor === "black" ? gameState.blackScore : gameState.whiteScore}
              isTurn={gameStarted && !gameState.isGameOver && gameState.currentPlayer === playerColor}
            />
          </div>
        </div>

        {/* Right Side Panel */}
        <div className="w-full lg:w-80 p-3 sm:p-4 lg:py-8 lg:pr-6 flex flex-col justify-center">
          <GameSidebar
            currentPlayer={gameState.currentPlayer as "black" | "white"}
            playerColor={playerColor}
            blackScore={gameState.blackScore}
            whiteScore={gameState.whiteScore}
            playerName={
              user?.displayName || user?.primaryEmail?.split("@")[0] || "You"
            }
            opponentName="AI"
            gameMode="ai"
            gameStatus={gameState.isGameOver ? "finished" : "playing"}
            onResign={handleResign}
            onRestart={() => {
              setShowGameOverModal(false);
              handleRestart();
            }}
            onUndo={handleUndo}
            canUndo={gameState.canUndo && !isAiThinking}
            isAiThinking={isAiThinking}
            difficulty={currentDifficulty}
            onDifficultyChange={handleDifficultyChange}
            isAuthenticated={!!user}
            undosRemaining={gameState.undosRemaining}
            gameHasStarted={gameStarted}
          />
        </div>
      </div>

      <Dialog open={showGameOverModal && gameState.isGameOver} onOpenChange={setShowGameOverModal}>
        <DialogContent className="bg-[#262421] border-white/10">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {gameState.winner === "draw"
                ? "Draw"
                : gameState.winner === playerColor
                  ? "You Won!"
                  : "Bot Wins"}
            </DialogTitle>
            <DialogDescription className="text-[#b3b1ad]">
              Final Score — Black: {gameState.blackScore} · White: {gameState.whiteScore}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setShowGameOverModal(false)}>
              Review Board
            </Button>
            <Button
              className="bg-[#81b64c] hover:bg-[#95c660] text-white font-semibold"
              onClick={() => {
                setShowGameOverModal(false);
                handleRestart();
              }}
            >
              New Game
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Resign Confirmation Dialog */}
      <Dialog
        open={showResignDialog}
        onOpenChange={(open) => dispatch(setShowResignDialog(open))}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Resign Game?</DialogTitle>
            <DialogDescription>
              Are you sure you want to resign this game? This action cannot be
              undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => dispatch(setShowResignDialog(false))}
            >
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmResign}>
              Resign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog
        open={showSettingsDialog}
        onOpenChange={(open) => dispatch(setShowSettingsDialog(open))}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Game Settings</DialogTitle>
            <DialogDescription>
              {gameStarted && !gameState.isGameOver
                ? "Resign or finish the current game to change difficulty."
                : "Adjust AI difficulty level. Changing difficulty will start a new game."}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <label className="block text-sm font-medium mb-3 text-gray-200">
              AI Difficulty
            </label>
            <div className="flex gap-2">
              {(["easy", "medium", "hard"] as Difficulty[]).map(
                (difficulty) => {
                  const isDisabled =
                    (gameStarted && !gameState.isGameOver) ||
                    (difficulty === "hard" && !user);

                  return (
                    <Button
                      key={difficulty}
                      variant={
                        currentDifficulty === difficulty ? "default" : "outline"
                      }
                      size="sm"
                      onClick={() => handleDifficultyChange(difficulty)}
                      disabled={isDisabled}
                      className={`capitalize ${
                        currentDifficulty === difficulty
                          ? getDifficultyColor(difficulty)
                          : isDisabled
                          ? "text-gray-500 cursor-not-allowed"
                          : "text-gray-400"
                      }`}
                    >
                      {difficulty === "hard" && !user && "🔒 "}
                      {difficulty}
                    </Button>
                  );
                }
              )}
            </div>
            {!user && (
              <p className="text-xs text-yellow-400 mt-2">
                🔒 Sign in to unlock hard difficulty
              </p>
            )}
            {gameStarted && !gameState.isGameOver && (
              <p className="text-xs text-gray-400 mt-2">
                Resign or finish the game to change difficulty
              </p>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => dispatch(setShowSettingsDialog(false))}>
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tutorial Dialog */}
      <TutorialDialog
        open={showTutorial}
        onComplete={handleTutorialComplete}
        onSkip={handleTutorialSkip}
      />
    </div>
  );
}
