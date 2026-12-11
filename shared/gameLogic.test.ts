import { describe, it, expect } from "vitest";
import {
  createInitialGameState,
  getValidMoves,
  makeMove,
  isValidMove,
  isValidRankSetType,
  generateRoomId,
} from "./gameLogic";

describe("shared/gameLogic", () => {
  it("creates a valid initial game state", () => {
    const state = createInitialGameState();
    expect(state.currentPlayer).toBe("black");
    expect(state.blackScore).toBe(2);
    expect(state.whiteScore).toBe(2);
    expect(state.validMoves).toHaveLength(4);
    expect(state.isGameOver).toBe(false);
    expect(state.winner).toBeNull();
    expect(state.drawOfferedBy).toBeNull();
    expect(state.rematchOfferedBy).toBeNull();
  });

  it("applies valid moves immutably and resets drawOfferedBy", () => {
    const initial = {
      ...createInitialGameState(),
      drawOfferedBy: "white" as const,
    };
    const next = makeMove(initial, 2, 3);

    // Original board untouched
    expect(initial.board[2][3]).toBeNull();
    expect(initial.blackScore).toBe(2);

    // Next state updated
    expect(next.board[2][3]).toBe("black");
    expect(next.board[3][3]).toBe("black");
    expect(next.blackScore).toBe(4);
    expect(next.whiteScore).toBe(1);
    expect(next.currentPlayer).toBe("white");
    expect(next.drawOfferedBy).toBeNull();
    expect(next.rematchOfferedBy).toBeNull();
    expect(next.moveHistory).toEqual([{ row: 2, col: 3 }]);
  });

  it("rejects moves when game is over or coordinates are invalid", () => {
    const initial = createInitialGameState();
    const ended = { ...initial, isGameOver: true };
    expect(isValidMove(ended, 2, 3)).toBe(false);
    expect(isValidMove(initial, -1, 0)).toBe(false);
    expect(isValidMove(initial, 2.5, 3)).toBe(false);
    expect(() => makeMove(ended, 2, 3)).toThrow("Invalid move");
  });

  it("detects a draw when board is full and scores are equal", () => {
    const board: ("black" | "white" | null)[][] = Array.from(
      { length: 8 },
      (_, r) =>
        Array.from({ length: 8 }, () =>
          r < 4 ? ("black" as const) : ("white" as const),
        ),
    );
    // Leave (3,7) empty; make (3,6) white and (3,5) black so black plays (3,7) and flips (3,6) -> 32-32 draw
    board[3][7] = null;
    board[3][6] = "white";
    board[3][5] = "black";
    // Adjust one white to black? Currently: rows 0..2 = 24 black, row 3 has 6 black + 1 white + 1 null -> 30 black, 33 white.
    // After black plays (3,7) and flips (3,6): 30 + 2 = 32 black, 33 - 1 = 32 white!
    const validMoves = getValidMoves(board, "black");
    const state = {
      ...createInitialGameState(),
      board,
      currentPlayer: "black" as const,
      validMoves,
      blackScore: 30,
      whiteScore: 33,
    };

    const next = makeMove(state, 3, 7);
    expect(next.isGameOver).toBe(true);
    expect(next.blackScore).toBe(32);
    expect(next.whiteScore).toBe(32);
    expect(next.winner).toBe("draw");
  });

  it("validates rank set types and generates 6-char alphanumeric room IDs", () => {
    expect(isValidRankSetType("beginner")).toBe(true);
    expect(isValidRankSetType("intermediate")).toBe(true);
    expect(isValidRankSetType("advanced")).toBe(true);
    expect(isValidRankSetType("custom")).toBe(true);
    expect(isValidRankSetType("grandmaster")).toBe(false);

    const roomId = generateRoomId();
    expect(roomId).toMatch(/^[A-Z0-9]{6}$/);
  });
});
