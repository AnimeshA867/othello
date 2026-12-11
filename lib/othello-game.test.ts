import { describe, it, expect } from "vitest";
import { OthelloGame, type Player } from "./othello-game";

function createEmptyBoard(): Player[][] {
  return Array.from({ length: 8 }, () => Array<Player>(8).fill(null));
}

describe("OthelloGame Core Engine", () => {
  describe("Initialization & Immutability", () => {
    it("initializes with standard 4 center discs and black to move", () => {
      const game = new OthelloGame("ai", "medium", "white");
      const state = game.getGameState();

      expect(state.currentPlayer).toBe("black");
      expect(state.blackScore).toBe(2);
      expect(state.whiteScore).toBe(2);
      expect(state.board[3][3]).toBe("white");
      expect(state.board[3][4]).toBe("black");
      expect(state.board[4][3]).toBe("black");
      expect(state.board[4][4]).toBe("white");
      expect(state.isGameOver).toBe(false);
      expect(state.winner).toBeNull();
      expect(state.validMoves).toHaveLength(4);
      expect(state.validMoves).toEqual(
        expect.arrayContaining([
          { row: 2, col: 3 },
          { row: 3, col: 2 },
          { row: 4, col: 5 },
          { row: 5, col: 4 },
        ]),
      );
    });

    it("returns immutable snapshots so external mutations do not corrupt internal state", () => {
      const game = new OthelloGame("ai", "easy", "white");
      const state = game.getGameState();
      state.board[0][0] = "black";
      state.validMoves.push({ row: 0, col: 0 });

      const freshState = game.getGameState();
      expect(freshState.board[0][0]).toBeNull();
      expect(freshState.validMoves).toHaveLength(4);
    });
  });

  describe("Move Validation & Piece Flipping", () => {
    it("flips captured pieces and switches turn on a valid move", () => {
      const game = new OthelloGame("ai", "medium", "white");
      const moved = game.makeMove(2, 3);
      const state = game.getGameState();

      expect(moved).toBe(true);
      expect(state.board[2][3]).toBe("black");
      expect(state.board[3][3]).toBe("black");
      expect(state.blackScore).toBe(4);
      expect(state.whiteScore).toBe(1);
      expect(state.currentPlayer).toBe("white");
      expect(state.lastMove).toEqual({ row: 2, col: 3 });
      expect(state.moveHistory).toHaveLength(1);
      expect(state.moveHistory[0].flippedPieces).toEqual([{ row: 3, col: 3 }]);
    });

    it("rejects out-of-bounds, occupied, non-integer, and non-capturing moves", () => {
      const game = new OthelloGame("ai", "medium", "white");
      expect(game.makeMove(-1, 0)).toBe(false);
      expect(game.makeMove(8, 8)).toBe(false);
      expect(game.makeMove(1.5, 2)).toBe(false);
      expect(game.makeMove(3, 3)).toBe(false); // occupied
      expect(game.makeMove(0, 0)).toBe(false); // no flips
      expect(game.getGameState().moveHistory).toHaveLength(0);
    });

    it("flips pieces across multiple directions simultaneously", () => {
      const game = new OthelloGame("friend", "medium", "white");
      const board = createEmptyBoard();
      // Place black anchors around (3,3) with white pieces in between
      board[3][1] = "black";
      board[3][2] = "white"; // horizontal left
      board[1][3] = "black";
      board[2][3] = "white"; // vertical up
      board[1][1] = "black";
      board[2][2] = "white"; // diagonal up-left
      game.setBoardState(board, "black");

      const moved = game.makeMove(3, 3);
      const state = game.getGameState();

      expect(moved).toBe(true);
      expect(state.board[3][2]).toBe("black");
      expect(state.board[2][3]).toBe("black");
      expect(state.board[2][2]).toBe("black");
      expect(state.blackScore).toBe(7);
      expect(state.whiteScore).toBe(0);
    });
  });

  describe("Turn Passing, Game Over, Draw & Resignation", () => {
    it("passes turn back to current player when opponent has no valid moves", () => {
      const game = new OthelloGame("ai", "medium", "white");
      const board = createEmptyBoard();
      // Row 0: [black, white, null, null, ...]
      // Row 1: [null, black, white, null, ...] -> after black plays (0,2), white has 0 pieces left except one unplayable?
      // Simpler: Black plays (0,2) flipping (0,1), leaving white at (7,7) with no moves, while black still has (7,5) -> (7,6 white) -> (7,7 white)?
      board[0][0] = "black";
      board[0][1] = "white";
      // Extra line so black still has another move after (0,2)
      board[2][0] = "black";
      board[2][1] = "white";
      board[2][2] = "white";
      // White has no black pieces sandwiched by white anywhere
      game.setBoardState(board, "black");

      expect(game.makeMove(0, 2)).toBe(true);
      const state = game.getGameState();
      expect(state.isGameOver).toBe(false);
      // White has no legal moves, so turn stays with black
      expect(state.currentPlayer).toBe("black");
      expect(state.validMoves).toContainEqual({ row: 2, col: 3 });
    });

    it("detects game over and returns 'draw' when scores are tied", () => {
      const game = new OthelloGame("ai", "medium", "white");
      const board = createEmptyBoard();
      // Fill top 4 rows with black (32) and bottom 4 rows with white (32)
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          board[r][c] = r < 4 ? "black" : "white";
        }
      }
      game.setBoardState(board, "black");

      const state = game.getGameState();
      expect(state.isGameOver).toBe(true);
      expect(state.blackScore).toBe(32);
      expect(state.whiteScore).toBe(32);
      expect(state.winner).toBe("draw");
      expect(state.validMoves).toHaveLength(0);
    });

    it("detects game over when neither player has valid moves on a partial board", () => {
      const game = new OthelloGame("ai", "medium", "white");
      const board = createEmptyBoard();
      board[0][0] = "black";
      board[0][1] = "black";
      board[7][7] = "white";
      game.setBoardState(board, "black");

      const state = game.getGameState();
      expect(state.isGameOver).toBe(true);
      expect(state.winner).toBe("black");
    });

    it("handles resignation cleanly and blocks subsequent moves", () => {
      const game = new OthelloGame("ai", "medium", "white");
      game.resign("black");

      const state = game.getGameState();
      expect(state.isGameOver).toBe(true);
      expect(state.winner).toBe("white");
      expect(state.resignedBy).toBe("black");
      expect(state.validMoves).toHaveLength(0);
      expect(game.makeMove(2, 3)).toBe(false);
    });
  });

  describe("Undo Behavior", () => {
    it("undoes both AI and human moves in AI mode and enforces undo limits", () => {
      const game = new OthelloGame("ai", "medium", "white"); // 1 undo allowed
      expect(game.canUndo()).toBe(false);
      expect(game.getUndosRemaining()).toBe(1);

      // Human (black) moves, then AI (white) moves
      expect(game.makeMove(2, 3)).toBe(true);
      const aiMove = game.getBestMove();
      expect(aiMove).not.toBeNull();
      expect(game.makeMove(aiMove!.row, aiMove!.col)).toBe(true);

      expect(game.canUndo()).toBe(true);
      expect(game.undoLastMove()).toBe(true);

      const state = game.getGameState();
      expect(state.moveHistory).toHaveLength(0);
      expect(state.currentPlayer).toBe("black");
      expect(state.blackScore).toBe(2);
      expect(state.whiteScore).toBe(2);
      expect(state.undosRemaining).toBe(0);
      expect(state.canUndo).toBe(false);
    });

    it("handles undo cleanly when AI goes first (human is white)", () => {
      const game = new OthelloGame("ai", "easy", "black"); // AI is black, human is white
      // AI opening move
      expect(game.makeMove(2, 3)).toBe(true);
      // Human hasn't moved yet -> cannot undo
      expect(game.canUndo()).toBe(false);

      // Human (white) moves, then AI (black) moves
      const humanMoves = game.getGameState().validMoves;
      expect(game.makeMove(humanMoves[0].row, humanMoves[0].col)).toBe(true);
      const aiReply = game.getBestMove();
      expect(game.makeMove(aiReply!.row, aiReply!.col)).toBe(true);

      expect(game.canUndo()).toBe(true);
      expect(game.undoLastMove()).toBe(true);

      // Should land back on white (human's turn) after AI's first move!
      const state = game.getGameState();
      expect(state.moveHistory).toHaveLength(1);
      expect(state.currentPlayer).toBe("white");
    });

    it("disables undo in friend mode and hard AI mode", () => {
      const friendGame = new OthelloGame("friend", "easy", "white");
      friendGame.makeMove(2, 3);
      friendGame.makeMove(2, 2);
      expect(friendGame.canUndo()).toBe(false);
      expect(friendGame.undoLastMove()).toBe(false);

      const hardGame = new OthelloGame("ai", "hard", "white");
      hardGame.makeMove(2, 3);
      hardGame.makeMove(2, 2);
      expect(hardGame.canUndo()).toBe(false);
      expect(hardGame.getUndosRemaining()).toBe(0);
    });
  });

  describe("AI Decision Engine", () => {
    it("returns a valid move for easy, medium, and hard difficulties", () => {
      for (const difficulty of ["easy", "medium", "hard"] as const) {
        const game = new OthelloGame("ai", difficulty, "black");
        const move = game.getBestMove();
        expect(move).not.toBeNull();
        expect(game.isValidMove(move!.row, move!.col, "black")).toBe(true);
      }
    });

    it("prefers taking an available corner on medium/hard difficulty", () => {
      const game = new OthelloGame("ai", "medium", "black");
      const board = createEmptyBoard();
      // Black can take corner (0,0) via (0,1 white) -> (0,2 black)
      board[0][1] = "white";
      board[0][2] = "black";
      // Or a worse interior move (3,3) via (3,2 white) -> (3,1 black)
      board[3][2] = "white";
      board[3][1] = "black";
      game.setBoardState(board, "black");

      const move = game.getBestMove();
      expect(move).toEqual({ row: 0, col: 0 });
    });

    it("does not mutate board state when computing minimax moves", () => {
      const game = new OthelloGame("ai", "medium", "black");
      const before = JSON.stringify(game.getGameState().board);
      game.getBestMove();
      const after = JSON.stringify(game.getGameState().board);
      expect(after).toBe(before);
    });
  });
});
