"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { Player, Position } from "@/lib/othello-game";
import { OthelloPiece3D } from "./othello-piece-3d";

interface OthelloBoardProps {
  board: Player[][];
  validMoves: Position[];
  lastMove: Position | null;
  currentPlayer: Player;
  onMove: (row: number, col: number) => void;
  disabled?: boolean;
  className?: string;
  isAiThinking?: boolean;
}

const COL_LABELS = ["A", "B", "C", "D", "E", "F", "G", "H"] as const;
const ROW_LABELS = ["8", "7", "6", "5", "4", "3", "2", "1"] as const;

export function OthelloBoard({
  board,
  validMoves,
  lastMove,
  currentPlayer,
  onMove,
  disabled = false,
  className,
  isAiThinking = false,
}: OthelloBoardProps) {
  const [flippingPieces, setFlippingPieces] = useState<Set<string>>(new Set());
  const previousBoardRef = useRef<Player[][]>(board);
  const flipTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const invalidTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [invalidMove, setInvalidMove] = useState<Position | null>(null);

  // Track flipping pieces when board changes, with proper timer cleanup
  useEffect(() => {
    const prevBoard = previousBoardRef.current;
    const newFlipping = new Set<string>();

    if (prevBoard.length === 8 && board.length === 8) {
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          if (
            prevBoard[r]?.[c] !== null &&
            board[r]?.[c] !== null &&
            prevBoard[r]?.[c] !== board[r]?.[c]
          ) {
            newFlipping.add(`${r}-${c}`);
          }
        }
      }
    }

    previousBoardRef.current = board.map((row) => [...row]);

    if (newFlipping.size > 0) {
      setFlippingPieces(newFlipping);
      if (flipTimeoutRef.current !== null) {
        clearTimeout(flipTimeoutRef.current);
      }
      flipTimeoutRef.current = setTimeout(() => {
        setFlippingPieces(new Set());
        flipTimeoutRef.current = null;
      }, 520);
    }
  }, [board]);

  useEffect(() => {
    return () => {
      if (flipTimeoutRef.current !== null) clearTimeout(flipTimeoutRef.current);
      if (invalidTimeoutRef.current !== null) clearTimeout(invalidTimeoutRef.current);
    };
  }, []);

  const isValidMove = (row: number, col: number) =>
    validMoves.some((m) => m.row === row && m.col === col);

  const isLastMove = (row: number, col: number) =>
    lastMove?.row === row && lastMove?.col === col;

  const isFlipping = (row: number, col: number) =>
    flippingPieces.has(`${row}-${col}`);

  const handleSquareClick = (row: number, col: number) => {
    if (disabled || isAiThinking) return;
    if (!isValidMove(row, col)) {
      setInvalidMove({ row, col });
      if (invalidTimeoutRef.current !== null) {
        clearTimeout(invalidTimeoutRef.current);
      }
      invalidTimeoutRef.current = setTimeout(() => {
        setInvalidMove(null);
        invalidTimeoutRef.current = null;
      }, 450);
      return;
    }
    onMove(row, col);
  };

  return (
    <div
      className={cn(
        "relative w-full max-w-[min(94vw,560px)] mx-auto select-none",
        className,
      )}
    >
      {/* Championship Satin Obsidian & Gold Frame */}
      <div className="rounded-2xl sm:rounded-3xl p-2 sm:p-3.5 bg-gradient-to-b from-[#161e2b] via-[#0e141f] to-[#090d14] border border-amber-400/20 shadow-[0_24px_60px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.08)]">
        {/* Top Column Coordinates */}
        <div className="grid grid-cols-8 pl-4 sm:pl-5 pr-0.5 mb-1">
          {COL_LABELS.map((col) => (
            <span
              key={`top-${col}`}
              className="text-center font-mono text-[10px] sm:text-xs font-medium text-amber-200/50 tracking-wider"
            >
              {col}
            </span>
          ))}
        </div>

        <div className="flex items-stretch">
          {/* Left Row Coordinates */}
          <div className="grid grid-rows-8 pr-1.5 sm:pr-2 py-0.5">
            {ROW_LABELS.map((row) => (
              <span
                key={`left-${row}`}
                className="flex items-center justify-center font-mono text-[10px] sm:text-xs font-medium text-amber-200/50"
              >
                {row}
              </span>
            ))}
          </div>

          {/* 8x8 Tournament Jade Felt Grid */}
          <div
            role="grid"
            aria-label="Othello 8 by 8 game board"
            className="relative flex-1 aspect-square grid grid-cols-8 grid-rows-8 gap-[2px] sm:gap-[3px] p-1 sm:p-1.5 rounded-xl felt-surface border border-emerald-400/20 shadow-[inset_0_2px_18px_rgba(0,0,0,0.6)]"
          >
            {/* Tournament Star Points at intersections (2,2), (2,6), (6,2), (6,6) */}
            <div className="pointer-events-none absolute inset-1 sm:inset-1.5 z-0">
              {[
                { top: "25%", left: "25%" },
                { top: "25%", left: "75%" },
                { top: "75%", left: "25%" },
                { top: "75%", left: "75%" },
              ].map((pt, i) => (
                <span
                  key={i}
                  style={{ top: pt.top, left: pt.left }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-emerald-200/25"
                />
              ))}
            </div>

            {board.map((row, rowIndex) =>
              row.map((cell, colIndex) => {
                const valid = isValidMove(rowIndex, colIndex);
                const last = isLastMove(rowIndex, colIndex);
                const flipping = isFlipping(rowIndex, colIndex);
                const invalid =
                  invalidMove?.row === rowIndex && invalidMove?.col === colIndex;
                const interactive = valid && !disabled && !isAiThinking;
                const coord = `${COL_LABELS[colIndex]}${ROW_LABELS[rowIndex]}`;
                const statusDesc = cell
                  ? `${cell} piece`
                  : valid && !isAiThinking
                    ? "valid move"
                    : "empty";

                return (
                  <motion.button
                    key={`${rowIndex}-${colIndex}`}
                    type="button"
                    role="gridcell"
                    aria-label={`${coord}, ${statusDesc}`}
                    onClick={() => handleSquareClick(rowIndex, colIndex)}
                    disabled={disabled}
                    whileHover={interactive ? { scale: 1.03 } : undefined}
                    whileTap={interactive ? { scale: 0.96 } : undefined}
                    className={cn(
                      "group relative aspect-square rounded-[5px] sm:rounded-lg transition-colors duration-150 overflow-hidden",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:z-10",
                      (rowIndex + colIndex) % 2 === 0
                        ? "bg-emerald-800/75"
                        : "bg-emerald-900/80",
                      interactive &&
                        "cursor-pointer hover:bg-emerald-700/80",
                      !interactive && "cursor-default",
                      last &&
                        "ring-2 ring-amber-400/90 shadow-[inset_0_0_12px_rgba(251,191,36,0.28)]",
                    )}
                  >
                    {/* Invalid move flash */}
                    {invalid && (
                      <span className="absolute inset-0 bg-red-500/35 animate-pulse pointer-events-none z-20" />
                    )}

                    {/* Valid move indicator + ghost preview on hover */}
                    {valid && !isAiThinking && !cell && (
                      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <span
                          className={cn(
                            "w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 rounded-full transition-all duration-200",
                            "bg-amber-300/85 ring-2 ring-amber-300/30 shadow-[0_0_10px_rgba(251,191,36,0.65)]",
                            "group-hover:scale-125 group-hover:bg-amber-200",
                          )}
                        />
                        {interactive && currentPlayer && (
                          <span
                            className={cn(
                              "absolute inset-1.5 rounded-full opacity-0 group-hover:opacity-30 transition-opacity duration-150",
                              currentPlayer === "black"
                                ? "bg-slate-950 ring-1 ring-white/30"
                                : "bg-white ring-1 ring-slate-300",
                            )}
                          />
                        )}
                      </div>
                    )}

                    {/* Disc */}
                    {cell && (
                      <motion.div
                        initial={{ scale: 0.55, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 26,
                        }}
                        className="absolute inset-[10%] flex items-center justify-center"
                      >
                        <OthelloPiece3D
                          color={cell}
                          isFlipping={flipping}
                          flipDirection={
                            flipping
                              ? cell === "black"
                                ? "toBlack"
                                : "toWhite"
                              : undefined
                          }
                        />
                      </motion.div>
                    )}

                    {/* Last move subtle corner dot */}
                    {last && (
                      <span className="pointer-events-none absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-amber-300 shadow-[0_0_6px_rgba(251,191,36,0.9)] z-10" />
                    )}
                  </motion.button>
                );
              }),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
