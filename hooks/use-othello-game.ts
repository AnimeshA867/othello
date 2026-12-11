"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import {
  OthelloGame,
  getOpponent,
  type GameState,
  type GameMode,
  type Difficulty,
  type PlayerColor,
} from "@/lib/othello-game";

export function useOthelloGame(
  gameMode: GameMode = "ai",
  difficulty: Difficulty = "medium",
  playerColor: PlayerColor = "black"
) {
  const aiColor: PlayerColor = getOpponent(playerColor);
  const aiColorRef = useRef<PlayerColor>(aiColor);

  useEffect(() => {
    aiColorRef.current = aiColor;
  }, [aiColor]);

  const [currentDifficulty, setCurrentDifficulty] = useState(difficulty);
  const gameRef = useRef<OthelloGame | null>(null);
  if (gameRef.current === null) {
    gameRef.current = new OthelloGame(gameMode, currentDifficulty, aiColor);
  }

  const [gameState, setGameState] = useState<GameState>(() =>
    gameRef.current!.getGameState()
  );
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const aiMoveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPendingAiMove = useCallback(() => {
    if (aiMoveTimeoutRef.current !== null) {
      clearTimeout(aiMoveTimeoutRef.current);
      aiMoveTimeoutRef.current = null;
    }
  }, []);

  const updateGameState = useCallback(() => {
    if (gameRef.current) {
      setGameState(gameRef.current.getGameState());
    }
  }, []);

  // Trigger AI move if it's the AI's turn (and chain if human has no valid moves)
  const triggerAiMoveIfNeeded = useCallback(() => {
    const game = gameRef.current;
    if (!game) return;

    const currentGameState = game.getGameState();
    if (
      gameMode === "ai" &&
      currentGameState.currentPlayer === aiColorRef.current &&
      !currentGameState.isGameOver
    ) {
      clearPendingAiMove();
      setIsAiThinking(true);

      aiMoveTimeoutRef.current = setTimeout(() => {
        aiMoveTimeoutRef.current = null;
        const activeGame = gameRef.current;
        if (!activeGame) {
          setIsAiThinking(false);
          return;
        }

        const aiMove = activeGame.getBestMove();
        if (aiMove) {
          const aiSuccess = activeGame.makeMove(aiMove.row, aiMove.col);
          if (aiSuccess) {
            const nextState = activeGame.getGameState();
            setGameState(nextState);

            // If human has no valid moves, AI goes again automatically
            if (
              !nextState.isGameOver &&
              nextState.currentPlayer === aiColorRef.current
            ) {
              triggerAiMoveIfNeeded();
              return;
            }
          }
        }
        setIsAiThinking(false);
      }, 650);
    }
  }, [gameMode, clearPendingAiMove]);

  const startGame = useCallback(() => {
    setGameStarted(true);
    if (aiColorRef.current === "black") {
      triggerAiMoveIfNeeded();
    }
  }, [triggerAiMoveIfNeeded]);

  const makeMove = useCallback(
    async (row: number, col: number) => {
      const game = gameRef.current;
      if (!game) return false;

      const currentState = game.getGameState();
      if (currentState.isGameOver) return false;

      // Prevent human from playing during AI's turn or while AI is thinking
      if (
        gameMode === "ai" &&
        (isAiThinking || currentState.currentPlayer === aiColorRef.current)
      ) {
        return false;
      }

      if (!gameStarted) {
        setGameStarted(true);
      }

      const success = game.makeMove(row, col);
      if (success) {
        updateGameState();
        if (gameMode === "ai") {
          triggerAiMoveIfNeeded();
        }
      }
      return success;
    },
    [gameMode, gameStarted, isAiThinking, updateGameState, triggerAiMoveIfNeeded]
  );

  const restartGame = useCallback(
    (newDifficulty?: Difficulty, newPlayerColor?: PlayerColor) => {
      clearPendingAiMove();

      const targetDifficulty = newDifficulty || currentDifficulty;
      const newAiColor: PlayerColor = newPlayerColor
        ? getOpponent(newPlayerColor)
        : aiColorRef.current;

      aiColorRef.current = newAiColor;
      setCurrentDifficulty(targetDifficulty);

      gameRef.current = new OthelloGame(gameMode, targetDifficulty, newAiColor);
      updateGameState();
      setIsAiThinking(false);
      setGameStarted(false);
    },
    [gameMode, currentDifficulty, clearPendingAiMove, updateGameState]
  );

  const resignGame = useCallback(() => {
    clearPendingAiMove();
    const game = gameRef.current;
    if (!game) return;

    const humanColor = getOpponent(aiColorRef.current);
    game.resign(humanColor);
    updateGameState();
    setIsAiThinking(false);
  }, [clearPendingAiMove, updateGameState]);

  const changeDifficulty = useCallback(
    (newDifficulty: Difficulty) => {
      restartGame(newDifficulty);
    },
    [restartGame]
  );

  const undoMove = useCallback(() => {
    const game = gameRef.current;
    if (!game) return false;

    const success = game.undoLastMove();
    if (success) {
      clearPendingAiMove();
      updateGameState();
      setIsAiThinking(false);
    }
    return success;
  }, [clearPendingAiMove, updateGameState]);

  useEffect(() => {
    return () => {
      clearPendingAiMove();
    };
  }, [clearPendingAiMove]);

  return {
    gameState,
    isAiThinking,
    gameStarted,
    makeMove,
    startGame,
    restartGame,
    resignGame,
    changeDifficulty,
    updateGameState,
    undoMove,
  };
}
