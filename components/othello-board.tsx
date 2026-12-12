"use client";

import { useState, useEffect, useRef } from "react";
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

const COL_LABELS = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const ROW_LABELS = ["8", "7", "6", "5", "4", "3", "2", "1"] as const;

export function OthelloBoard({
  board,
  validMoves,
  lastMove,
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
      }, 380);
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
      }, 350);
      return;
    }
    onMove(row, col);
  };

  return (
    <div
      className={cn(
        "relative isolate w-full max-w-[min(94vw,560px)] mx-auto select-none",
        className,
      )}
    >
      {/* Flat, crisp Chess.com-style 8x8 board */}
      <div
        role="grid"
        aria-label="Othello 8 by 8 game board"
        className="w-full aspect-square grid grid-cols-8 grid-rows-8 rounded-[4px] overflow-hidden bg-[#1b4d32] gap-[1px] p-[1px] shadow-[0_6px_24px_rgba(0,0,0,0.45)]"
      >
        {board.map((row, rowIndex) =>
          row.map((cell, colIndex) => {
            const valid = isValidMove(rowIndex, colIndex);
            const last = isLastMove(rowIndex, colIndex);
            const flipping = isFlipping(rowIndex, colIndex);
            const invalid =
              invalidMove?.row === rowIndex && invalidMove?.col === colIndex;
            const interactive = valid && !disabled && !isAiThinking;
            const coord = `${COL_LABELS[colIndex].toUpperCase()}${ROW_LABELS[rowIndex]}`;
            const statusDesc = cell
              ? `${cell} piece`
              : valid && !isAiThinking
                ? "valid move"
                : "empty";

            return (
              <button
                key={`${rowIndex}-${colIndex}`}
                type="button"
                role="gridcell"
                aria-label={`${coord}, ${statusDesc}`}
                onClick={() => handleSquareClick(rowIndex, colIndex)}
                disabled={disabled}
                className={cn(
                  "group relative aspect-square flex items-center justify-center transition-colors duration-100",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/80",
                  (rowIndex + colIndex) % 2 === 0
                    ? "bg-[#2f7d52]"
                    : "bg-[#286d47]",
                  interactive && "cursor-pointer hover:bg-[#358c5c]",
                  !interactive && "cursor-default",
                )}
              >
                {/* Last move highlight (Chess.com subtle yellow tint) */}
                {last && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[#f6f669]/35"
                  />
                )}

                {/* Invalid move flash */}
                {invalid && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-red-500/35 z-20"
                  />
                )}

                {/* Embedded Chess.com-style coordinates */}
                {colIndex === 0 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-[2px] left-[3px] text-[9px] sm:text-[11px] font-semibold leading-none text-white/55"
                  >
                    {ROW_LABELS[rowIndex]}
                  </span>
                )}
                {rowIndex === 7 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-[2px] right-[3px] text-[9px] sm:text-[11px] font-semibold leading-none text-white/55"
                  >
                    {COL_LABELS[colIndex]}
                  </span>
                )}

                {/* Valid move indicator (Chess.com translucent dark dot) */}
                {valid && !isAiThinking && !cell && (
                  <span
                    aria-hidden="true"
                    className="w-[30%] h-[30%] rounded-full bg-black/25 group-hover:bg-black/40 group-hover:scale-110 transition-all duration-100 pointer-events-none"
                  />
                )}

                {/* Disc */}
                {cell && (
                  <div className="relative w-[82%] h-[82%]">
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
                  </div>
                )}
              </button>
            );
          }),
        )}
      </div>
    </div>
  );
}
