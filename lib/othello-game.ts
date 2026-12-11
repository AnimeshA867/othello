import { getStorageItem } from "./storage-helpers";

export type PlayerColor = "black" | "white";
export type Player = PlayerColor | null;
export type GameMode = "ai" | "friend";
export type Difficulty = "easy" | "medium" | "hard";

export interface Position {
  row: number;
  col: number;
}

export interface MoveRecord {
  player: PlayerColor;
  position: Position;
  flippedPieces: Position[];
  timestamp: number;
}

export interface GameState {
  board: Player[][];
  currentPlayer: PlayerColor;
  gameMode: GameMode;
  difficulty?: Difficulty;
  isGameOver: boolean;
  winner: PlayerColor | "draw" | null;
  blackScore: number;
  whiteScore: number;
  validMoves: Position[];
  lastMove: Position | null;
  moveHistory: MoveRecord[];
  canUndo: boolean;
  undosRemaining: number;
  resignedBy?: PlayerColor | null;
}

const DIRECTIONS: readonly [number, number][] = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];

// Positional weight matrix tuned for Othello strategy:
// High value on corners, penalty on X-squares/C-squares adjacent to corners.
const POSITION_WEIGHTS: readonly (readonly number[])[] = [
  [100, -20, 10, 5, 5, 10, -20, 100],
  [-20, -50, -2, -2, -2, -2, -50, -20],
  [10, -2, 5, 1, 1, 5, -2, 10],
  [5, -2, 1, 0, 0, 1, -2, 5],
  [5, -2, 1, 0, 0, 1, -2, 5],
  [10, -2, 5, 1, 1, 5, -2, 10],
  [-20, -50, -2, -2, -2, -2, -50, -20],
  [100, -20, 10, 5, 5, 10, -20, 100],
];

export function getOpponent(player: PlayerColor): PlayerColor {
  return player === "black" ? "white" : "black";
}

export class OthelloGame {
  private board: Player[][];
  private currentPlayer: PlayerColor;
  private gameMode: GameMode;
  private difficulty: Difficulty;
  private aiPlayer: PlayerColor;
  private moveHistory: MoveRecord[];
  private undosUsed: number;
  private resignedBy: PlayerColor | null;

  constructor(
    gameMode: GameMode = "ai",
    difficulty: Difficulty = "medium",
    aiColor: PlayerColor = "white"
  ) {
    this.gameMode = gameMode;
    this.difficulty = difficulty;
    this.aiPlayer = aiColor;
    this.board = this.initializeBoard();
    this.currentPlayer = "black"; // Black always starts in Othello
    this.moveHistory = [];
    this.undosUsed = 0;
    this.resignedBy = null;
  }

  private initializeBoard(): Player[][] {
    const board: Player[][] = Array.from({ length: 8 }, () =>
      Array<Player>(8).fill(null)
    );

    // Initial setup - center 4 pieces
    board[3][3] = "white";
    board[3][4] = "black";
    board[4][3] = "black";
    board[4][4] = "white";

    return board;
  }

  public setBoardState(
    board: Player[][],
    currentPlayer: PlayerColor
  ): void {
    this.board = board.map((row) => [...row]);
    this.currentPlayer = currentPlayer;
    this.resignedBy = null;
  }

  public resign(resigningPlayer: PlayerColor): void {
    this.resignedBy = resigningPlayer;
  }

  public getGameState(): GameState {
    const scores = this.calculateScores();
    const currentMoves = this.resignedBy
      ? []
      : this.getValidMoves(this.currentPlayer);
    const opponentMoves = this.resignedBy
      ? []
      : currentMoves.length > 0
        ? [true] // non-empty sentinel; avoids extra board scan
        : this.getValidMoves(getOpponent(this.currentPlayer));

    const isGameOver =
      this.resignedBy !== null ||
      (currentMoves.length === 0 && opponentMoves.length === 0);

    let winner: PlayerColor | "draw" | null = null;
    if (this.resignedBy !== null) {
      winner = getOpponent(this.resignedBy);
    } else if (isGameOver) {
      if (scores.black > scores.white) winner = "black";
      else if (scores.white > scores.black) winner = "white";
      else winner = "draw";
    }

    const lastMove =
      this.moveHistory.length > 0
        ? { ...this.moveHistory[this.moveHistory.length - 1].position }
        : null;

    return {
      board: this.board.map((row) => [...row]),
      currentPlayer: this.currentPlayer,
      gameMode: this.gameMode,
      difficulty: this.difficulty,
      isGameOver,
      winner,
      blackScore: scores.black,
      whiteScore: scores.white,
      validMoves: isGameOver ? [] : currentMoves,
      lastMove,
      moveHistory: this.moveHistory.map((m) => ({
        ...m,
        position: { ...m.position },
        flippedPieces: m.flippedPieces.map((p) => ({ ...p })),
      })),
      canUndo: this.canUndo(),
      undosRemaining: this.getUndosRemaining(),
      resignedBy: this.resignedBy,
    };
  }

  public makeMove(row: number, col: number): boolean {
    if (this.resignedBy !== null) {
      return false;
    }

    if (!this.isValidMove(row, col, this.currentPlayer)) {
      return false;
    }

    const flippedPieces = this.getFlippedPieces(row, col, this.currentPlayer);
    const movePlayer = this.currentPlayer;

    this.moveHistory.push({
      player: movePlayer,
      position: { row, col },
      flippedPieces: flippedPieces.map((p) => ({ ...p })),
      timestamp: Date.now(),
    });

    // Place piece & flip captured pieces
    this.board[row][col] = movePlayer;
    for (const { row: r, col: c } of flippedPieces) {
      this.board[r][c] = movePlayer;
    }

    // Switch to opponent; if opponent has no valid moves, pass turn back
    const nextPlayer = getOpponent(movePlayer);
    if (this.getValidMoves(nextPlayer).length > 0) {
      this.currentPlayer = nextPlayer;
    } else {
      this.currentPlayer = movePlayer;
    }

    return true;
  }

  public isValidMove(row: number, col: number, player: PlayerColor): boolean {
    if (
      !Number.isInteger(row) ||
      !Number.isInteger(col) ||
      row < 0 ||
      row >= 8 ||
      col < 0 ||
      col >= 8
    ) {
      return false;
    }
    if (this.board[row][col] !== null) return false;

    return this.getFlippedPieces(row, col, player).length > 0;
  }

  public getValidMoves(player: PlayerColor): Position[] {
    const validMoves: Position[] = [];

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if (this.board[row][col] === null && this.isValidMove(row, col, player)) {
          validMoves.push({ row, col });
        }
      }
    }

    return validMoves;
  }

  public getFlippedPieces(
    row: number,
    col: number,
    player: PlayerColor
  ): Position[] {
    const flippedPieces: Position[] = [];
    const opponent = getOpponent(player);

    for (const [dr, dc] of DIRECTIONS) {
      const piecesToFlip: Position[] = [];
      let r = row + dr;
      let c = col + dc;

      while (
        r >= 0 &&
        r < 8 &&
        c >= 0 &&
        c < 8 &&
        this.board[r][c] === opponent
      ) {
        piecesToFlip.push({ row: r, col: c });
        r += dr;
        c += dc;
      }

      if (
        r >= 0 &&
        r < 8 &&
        c >= 0 &&
        c < 8 &&
        this.board[r][c] === player &&
        piecesToFlip.length > 0
      ) {
        flippedPieces.push(...piecesToFlip);
      }
    }

    return flippedPieces;
  }

  private calculateScores(): { black: number; white: number } {
    let black = 0;
    let white = 0;

    for (let row = 0; row < 8; row++) {
      for (let col = 0; col < 8; col++) {
        if (this.board[row][col] === "black") black++;
        else if (this.board[row][col] === "white") white++;
      }
    }

    return { black, white };
  }

  private isGameOver(): boolean {
    if (this.resignedBy !== null) return true;
    return (
      this.getValidMoves("black").length === 0 &&
      this.getValidMoves("white").length === 0
    );
  }

  // AI Methods
  public getBestMove(): Position | null {
    if (this.resignedBy !== null) return null;
    const validMoves = this.getValidMoves(this.currentPlayer);
    if (validMoves.length === 0) return null;

    switch (this.difficulty) {
      case "easy":
        return this.getRandomMove(validMoves);
      case "medium":
        return this.getMinimaxMove(3);
      case "hard":
        return this.getMinimaxMove(5);
      default:
        return this.getRandomMove(validMoves);
    }
  }

  private getRandomMove(validMoves: Position[]): Position {
    return validMoves[Math.floor(Math.random() * validMoves.length)];
  }

  private orderMoves(moves: Position[]): Position[] {
    return [...moves].sort(
      (a, b) => POSITION_WEIGHTS[b.row][b.col] - POSITION_WEIGHTS[a.row][a.col]
    );
  }

  private getMinimaxMove(depth: number): Position | null {
    const validMoves = this.orderMoves(this.getValidMoves(this.currentPlayer));
    if (validMoves.length === 0) return null;
    if (validMoves.length === 1) return validMoves[0];

    const maximizingPlayer = this.currentPlayer;
    let bestMove = validMoves[0];
    let bestScore = Number.NEGATIVE_INFINITY;
    let alpha = Number.NEGATIVE_INFINITY;
    const beta = Number.POSITIVE_INFINITY;

    for (const move of validMoves) {
      const gameCopy = this.copyGame();
      gameCopy.makeMove(move.row, move.col);
      // Determine maximizing based on whose turn it ACTUALLY is (handles turn passes!)
      const nextIsMaximizing = gameCopy.currentPlayer === maximizingPlayer;
      const score = this.minimax(
        gameCopy,
        depth - 1,
        alpha,
        beta,
        nextIsMaximizing,
        maximizingPlayer
      );

      if (score > bestScore) {
        bestScore = score;
        bestMove = move;
      }
      alpha = Math.max(alpha, score);
    }

    return bestMove;
  }

  private minimax(
    game: OthelloGame,
    depth: number,
    alpha: number,
    beta: number,
    isMaximizing: boolean,
    maximizingPlayer: PlayerColor
  ): number {
    if (depth === 0 || game.isGameOver()) {
      return this.evaluateBoard(game, maximizingPlayer);
    }

    const validMoves = this.orderMoves(game.getValidMoves(game.currentPlayer));

    if (validMoves.length === 0) {
      // Pass turn immutably on a copy
      const passedGame = game.copyGame();
      passedGame.currentPlayer = getOpponent(passedGame.currentPlayer);
      const nextIsMaximizing = passedGame.currentPlayer === maximizingPlayer;
      return this.minimax(
        passedGame,
        depth - 1,
        alpha,
        beta,
        nextIsMaximizing,
        maximizingPlayer
      );
    }

    if (isMaximizing) {
      let maxEval = Number.NEGATIVE_INFINITY;
      for (const move of validMoves) {
        const gameCopy = game.copyGame();
        gameCopy.makeMove(move.row, move.col);
        const nextIsMaximizing = gameCopy.currentPlayer === maximizingPlayer;
        const score = this.minimax(
          gameCopy,
          depth - 1,
          alpha,
          beta,
          nextIsMaximizing,
          maximizingPlayer
        );
        maxEval = Math.max(maxEval, score);
        alpha = Math.max(alpha, score);
        if (beta <= alpha) break;
      }
      return maxEval;
    } else {
      let minEval = Number.POSITIVE_INFINITY;
      for (const move of validMoves) {
        const gameCopy = game.copyGame();
        gameCopy.makeMove(move.row, move.col);
        const nextIsMaximizing = gameCopy.currentPlayer === maximizingPlayer;
        const score = this.minimax(
          gameCopy,
          depth - 1,
          alpha,
          beta,
          nextIsMaximizing,
          maximizingPlayer
        );
        minEval = Math.min(minEval, score);
        beta = Math.min(beta, score);
        if (beta <= alpha) break;
      }
      return minEval;
    }
  }

  private evaluateBoard(
    game: OthelloGame,
    maximizingPlayer: PlayerColor
  ): number {
    const opponent = getOpponent(maximizingPlayer);
    const scores = game.calculateScores();
    const totalPieces = scores.black + scores.white;

    // Terminal state evaluation: prioritize actual victory/defeat
    if (game.isGameOver()) {
      const diff = scores[maximizingPlayer] - scores[opponent];
      if (diff > 0) return 10000 + diff;
      if (diff < 0) return -10000 + diff;
      return 0;
    }

    // Positional score
    let positionalScore = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const cell = game.board[r][c];
        if (cell === maximizingPlayer) {
          positionalScore += POSITION_WEIGHTS[r][c];
        } else if (cell === opponent) {
          positionalScore -= POSITION_WEIGHTS[r][c];
        }
      }
    }

    // Piece count weight increases in late game
    const pieceDiff = scores[maximizingPlayer] - scores[opponent];
    const pieceWeight = totalPieces > 48 ? 6 : 1;

    // Mobility (number of available moves)
    const myMobility = game.getValidMoves(maximizingPlayer).length;
    const oppMobility = game.getValidMoves(opponent).length;
    const mobilityScore = (myMobility - oppMobility) * 4;

    return positionalScore + pieceDiff * pieceWeight + mobilityScore;
  }

  private copyGame(): OthelloGame {
    const copy = new OthelloGame(this.gameMode, this.difficulty, this.aiPlayer);
    copy.board = this.board.map((row) => [...row]);
    copy.currentPlayer = this.currentPlayer;
    copy.resignedBy = this.resignedBy;
    return copy;
  }

  public getUndoLimit(): number {
    if (this.gameMode !== "ai") return 0;
    switch (this.difficulty) {
      case "easy":
        return 3;
      case "medium":
        return 1;
      case "hard":
        return 0;
      default:
        return 0;
    }
  }

  public getUndosRemaining(): number {
    return Math.max(0, this.getUndoLimit() - this.undosUsed);
  }

  public canUndo(): boolean {
    if (this.gameMode !== "ai") return false;
    if (this.resignedBy !== null) return false;
    if (this.getUndosRemaining() <= 0) return false;
    const humanPlayer = getOpponent(this.aiPlayer);
    // Must have at least one human move in history to undo back to
    return this.moveHistory.some((m) => m.player === humanPlayer);
  }

  public undoLastMove(): boolean {
    if (!this.canUndo()) {
      return false;
    }

    const humanPlayer = getOpponent(this.aiPlayer);

    // Pop moves backwards until we pop the most recent human move.
    // This handles consecutive AI moves (human passed), consecutive human moves (AI passed),
    // and AI-first (human = white) cleanly without soft-locking.
    while (this.moveHistory.length > 0) {
      const removed = this.moveHistory.pop();
      if (removed && removed.player === humanPlayer) {
        break;
      }
    }

    this.reconstructBoardFromHistory();
    this.undosUsed++;

    return true;
  }

  private reconstructBoardFromHistory(): void {
    this.board = this.initializeBoard();
    this.currentPlayer = "black";
    this.resignedBy = null;

    for (const move of this.moveHistory) {
      this.board[move.position.row][move.position.col] = move.player;
      for (const { row, col } of move.flippedPieces) {
        this.board[row][col] = move.player;
      }
    }

    if (this.moveHistory.length === 0) {
      this.currentPlayer = "black";
    } else {
      const lastMove = this.moveHistory[this.moveHistory.length - 1];
      const nextPlayer = getOpponent(lastMove.player);
      this.currentPlayer =
        this.getValidMoves(nextPlayer).length > 0 ? nextPlayer : lastMove.player;
    }
  }
}

export const getNameIfAny = (): string => {
  const name = getStorageItem("playerName");
  return name ? name : "";
};
