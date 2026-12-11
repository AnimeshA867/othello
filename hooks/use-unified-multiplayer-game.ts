"use client";

import { useState, useCallback, useEffect } from "react";
import { useWebSocketGame, type WebSocketMessage } from "./use-websocket-game";
import type { GameState, Player, PlayerColor } from "@/lib/othello-game";
import { getValidMoves, RankSetType } from "@/shared/gameLogic";

type MultiplayerGameMode = "ai" | "friend" | "ranked";

interface RankedMultiplayerGameState extends Omit<GameState, "gameMode" | "moveHistory"> {
  localPlayer: PlayerColor | null;
  opponentName?: string;
  opponentRank?: number;
  isWaitingForPlayer: boolean;
  roomId: string | null;
  rankSetType?: RankSetType;
  gameMode: MultiplayerGameMode;
  moveHistory: GameState["moveHistory"] | Array<{ row: number; col: number }>;
  drawOfferedBy?: PlayerColor | null;
}

interface UnifiedMultiplayerGameState extends Omit<GameState, "gameMode" | "moveHistory"> {
  localPlayer: Player | null;
  opponentName?: string;
  opponentRank?: number;
  isWaitingForPlayer: boolean;
  roomId: string | null;
  rankSetType?: RankSetType;
  gameMode: MultiplayerGameMode;
  moveHistory: GameState["moveHistory"] | Array<{ row: number; col: number }>;
  drawOfferedBy?: PlayerColor | null;
  rematchOfferedBy?: PlayerColor | null;
  chatMessages?: Array<{
    message: string;
    sender: Player;
    senderName: string;
    timestamp: number;
  }>;
}

function createStartingBoard(): ("black" | "white" | null)[][] {
  const board: ("black" | "white" | null)[][] = Array.from({ length: 8 }, () =>
    Array<"black" | "white" | null>(8).fill(null),
  );
  board[3][3] = "white";
  board[3][4] = "black";
  board[4][3] = "black";
  board[4][4] = "white";
  return board;
}

export function useUnifiedMultiplayerGame() {
  const {
    sendMessage,
    websocketState,
    createRoom,
    joinRoom,
    makeMove: sendMove,
    restartGame: sendRestart,
    resignGame: sendResign,
    abandonGame: sendAbandon,
    offerDraw: sendDrawOffer,
    acceptDraw: sendAcceptDraw,
    declineDraw: sendDeclineDraw,
    offerRematch: sendRematchOffer,
    acceptRematch: sendAcceptRematch,
    declineRematch: sendDeclineRematch,
    sendChatMessage: sendChatMsg,
    disconnect,
    onMessage,
  } = useWebSocketGame();

  const [gameState, setGameState] = useState<UnifiedMultiplayerGameState>({
    board: Array(8)
      .fill(null)
      .map(() => Array(8).fill(null)),
    currentPlayer: "black",
    blackScore: 2,
    whiteScore: 2,
    validMoves: [],
    lastMove: null,
    isGameOver: false,
    winner: null,
    gameMode: "friend",
    localPlayer: null,
    isWaitingForPlayer: true,
    roomId: null,
    moveHistory: [],
    canUndo: false,
    undosRemaining: 0,
    drawOfferedBy: null,
    rematchOfferedBy: null,
    chatMessages: [],
  });
  // Register message handlers
  useEffect(() => {
    const unsubscribe = onMessage((message: WebSocketMessage) => {
      switch (message.type) {
        case "room_created":
          setGameState((prev) => {
            console.log(
              "Room created, no color assigned yet (waiting for match):",
              message.roomId,
            );
            return {
              ...prev,
              roomId: message.roomId,
              isWaitingForPlayer: true,
            };
          });
          break;

        case "player_assigned":
          setGameState((prev) => ({
            ...prev,
            localPlayer: message.player,
            roomId: message.roomId,
            isWaitingForPlayer: false,
          }));
          break;

        case "player_joined":
          setGameState((prev) => {
            if (message.player && !prev.localPlayer) {
              return {
                ...prev,
                localPlayer: message.player === "black" ? "black" : "white",
                roomId: message.roomId ?? prev.roomId,
              };
            }
            const isOpponent =
              message.player && message.player !== prev.localPlayer;
            return {
              ...prev,
              roomId: message.roomId ?? prev.roomId,
              opponentName: isOpponent ? message.playerName : prev.opponentName,
              opponentRank: isOpponent ? message.rank : prev.opponentRank,
            };
          });
          break;

        case "game_ready":
          setGameState((prev) => {
            const initialBoard = createStartingBoard();
            const validMoves = getValidMoves(initialBoard, "black");
            const localRole = prev.localPlayer ?? websocketState.playerRole;

            return {
              ...prev,
              board: initialBoard,
              currentPlayer: "black",
              blackScore: 2,
              whiteScore: 2,
              validMoves,
              lastMove: null,
              isGameOver: false,
              winner: null,
              drawOfferedBy: null,
              rematchOfferedBy: null,
              isWaitingForPlayer: false,
              opponentName:
                localRole === "black"
                  ? message.players.white
                  : message.players.black,
            };
          });
          break;

        case "game_state":
          setGameState((prev) => {
            const updatedBoard = message.gameState.board || prev.board;
            return {
              ...prev,
              ...message.gameState,
              board: updatedBoard,
              gameMode: prev.gameMode,
              localPlayer: prev.localPlayer,
              roomId: prev.roomId,
              isWaitingForPlayer: prev.isWaitingForPlayer,
              opponentName: prev.opponentName,
            };
          });
          break;

        case "game_restarted":
          setGameState((prev) => {
            const initialBoard = createStartingBoard();
            return {
              ...prev,
              board: initialBoard,
              currentPlayer: "black",
              blackScore: 2,
              whiteScore: 2,
              validMoves: getValidMoves(initialBoard, "black"),
              lastMove: null,
              isGameOver: false,
              winner: null,
              moveHistory: [],
              drawOfferedBy: null,
              rematchOfferedBy: null,
            };
          });
          break;

        case "player_resigned":
          setGameState((prev) => ({
            ...prev,
            isGameOver: true,
            winner:
              message.player === "black"
                ? "white"
                : message.player === "white"
                  ? "black"
                  : prev.localPlayer,
            drawOfferedBy: null,
            rematchOfferedBy: null,
          }));
          break;

        case "waiting_for_player":
          setGameState((prev) => ({
            ...prev,
            isWaitingForPlayer: true,
          }));
          break;

        case "draw_offered":
          setGameState((prev) => ({
            ...prev,
            drawOfferedBy: message.player,
          }));
          break;

        case "draw_declined":
          setGameState((prev) => ({
            ...prev,
            drawOfferedBy: null,
          }));
          break;

        case "game_over":
          setGameState((prev) => ({
            ...prev,
            isGameOver: true,
            winner: message.winner,
            drawOfferedBy: null,
            rematchOfferedBy: null,
          }));
          break;

        case "rematch_offered":
          setGameState((prev) => ({
            ...prev,
            rematchOfferedBy: message.player,
          }));
          break;

        case "rematch_declined":
          setGameState((prev) => ({
            ...prev,
            rematchOfferedBy: null,
          }));
          break;

        case "chat_message":
          setGameState((prev) => ({
            ...prev,
            chatMessages: [
              ...(prev.chatMessages || []),
              {
                message: message.message,
                sender: message.sender,
                senderName: message.senderName,
                timestamp: message.timestamp,
              },
            ],
          }));
          break;

        case "player_disconnected":
          setGameState((prev) => ({
            ...prev,
            isGameOver: true,
            winner: prev.winner ?? (prev.localPlayer as PlayerColor | null),
          }));
          break;

        case "error":
          console.error("WebSocket error:", message.message);
          break;
      }
    });

    return unsubscribe;
  }, [onMessage, websocketState.playerRole]);
  const createGameRoom = useCallback(
    (playerName?: string) => {
      createRoom(playerName);
    },
    [createRoom],
  );

  const joinRandomGame = useCallback(
    (
      playerName?: string,
      rankSetType: RankSetType = "beginner",
      rank: number = 1000,
    ) => {
      sendMessage({
        type: "join_random",
        rankSetType,
        rank,
        playerName,
      });

      setGameState((prev) => ({
        ...prev,
        rankSetType,
        isWaitingForPlayer: true,
      }));
    },
    [sendMessage],
  );

  const joinGameRoom = useCallback(
    (roomId: string, playerName?: string) => {
      joinRoom(roomId, playerName);
    },
    [joinRoom],
  );

  const makeMove = useCallback(
    (row: number, col: number) => {
      if (gameState.isGameOver) {
        return false;
      }

      const activeRole = gameState.localPlayer ?? websocketState.playerRole;
      if (activeRole !== gameState.currentPlayer) {
        return false;
      }

      const isValidMove = gameState.validMoves.some(
        (move) => move.row === row && move.col === col,
      );

      if (!isValidMove) {
        return false;
      }

      sendMove(row, col);
      return true;
    },
    [
      gameState.isGameOver,
      gameState.localPlayer,
      gameState.currentPlayer,
      gameState.validMoves,
      websocketState.playerRole,
      sendMove,
    ],
  );

  const restartGame = useCallback(() => {
    sendRestart();
  }, [sendRestart]);

  const resignGame = useCallback(() => {
    sendResign();
  }, [sendResign]);
  const abandonGame = useCallback(() => {
    sendAbandon();
  }, [sendAbandon]);

  const offerDraw = useCallback(() => {
    sendDrawOffer();
  }, [sendDrawOffer]);

  const acceptDraw = useCallback(() => {
    sendAcceptDraw();
  }, [sendAcceptDraw]);

  const declineDraw = useCallback(() => {
    sendDeclineDraw();
  }, [sendDeclineDraw]);

  const offerRematch = useCallback(() => {
    sendRematchOffer();
  }, [sendRematchOffer]);

  const acceptRematch = useCallback(() => {
    sendAcceptRematch();
  }, [sendAcceptRematch]);

  const declineRematch = useCallback(() => {
    sendDeclineRematch();
  }, [sendDeclineRematch]);

  const sendChatMessage = useCallback(
    (message: string, senderName?: string) => {
      sendChatMsg(message, senderName);
    },
    [sendChatMsg],
  );

  const leaveRoom = useCallback(() => {
    disconnect();
    setGameState({
      board: Array(8)
        .fill(null)
        .map(() => Array(8).fill(null)),
      currentPlayer: "black",
      blackScore: 2,
      whiteScore: 2,
      validMoves: [],
      lastMove: null,
      isGameOver: false,
      winner: null,
      gameMode: "friend",
      localPlayer: null,
      isWaitingForPlayer: true,
      roomId: null,
      moveHistory: [],
      canUndo: false,
      undosRemaining: 0,
      drawOfferedBy: null,
      rematchOfferedBy: null,
      chatMessages: [],
    });
  }, [disconnect]);

  // Initialize the board when component mounts
  useEffect(() => {
    const initialBoard = Array(8)
      .fill(null)
      .map(() => Array(8).fill(null));
    initialBoard[3][3] = "white";
    initialBoard[3][4] = "black";
    initialBoard[4][3] = "black";
    initialBoard[4][4] = "white";

    setGameState((prev) => ({
      ...prev,
      board: initialBoard,
      blackScore: 2,
      whiteScore: 2,
    }));
  }, []);

  return {
    gameState,
    websocketState,
    createGameRoom,
    joinGameRoom,
    makeMove,
    restartGame,
    resignGame,
    abandonGame,
    offerDraw,
    acceptDraw,
    declineDraw,
    offerRematch,
    acceptRematch,
    declineRematch,
    sendChatMessage,
    leaveRoom,
    joinRandomGame,
    isConnected: websocketState.isConnected,
    isConnecting: websocketState.isConnecting,
    error: websocketState.error,
  };
}

export function useRankedMultiplayerGame() {
  const {
    websocketState,
    sendMessage,
    createRoom,
    joinRoom,
    makeMove: sendMove,
    restartGame: sendRestart,
    resignGame: sendResign,
    abandonGame: sendAbandon,
    offerDraw: sendDrawOffer,
    acceptDraw: sendAcceptDraw,
    declineDraw: sendDeclineDraw,
    disconnect,
    onMessage,
  } = useWebSocketGame();

  const [gameState, setGameState] = useState<RankedMultiplayerGameState>({
    board: Array(8)
      .fill(null)
      .map(() => Array(8).fill(null)),
    currentPlayer: "black",
    blackScore: 2,
    whiteScore: 2,
    validMoves: [],
    lastMove: null,
    isGameOver: false,
    winner: null,
    gameMode: "ranked",
    localPlayer: null,
    isWaitingForPlayer: true,
    roomId: null,
    moveHistory: [],
    canUndo: false,
    undosRemaining: 0,
    drawOfferedBy: null,
  });

  // Join random ranked game
  const joinRandomGame = useCallback(
    (
      rankSetType: RankSetType = "beginner",
      rank: number = 1000,
      playerName?: string,
    ) => {
      sendMessage({
        type: "join_random",
        rankSetType,
        rank,
        playerName,
      });

      setGameState((prev) => ({
        ...prev,
        rankSetType,
        isWaitingForPlayer: true,
      }));
    },
    [sendMessage],
  );

  // Register message handlers
  useEffect(() => {
    const unsubscribe = onMessage((message: WebSocketMessage) => {
      switch (message.type) {
        case "room_created":
          setGameState((prev) => {
            console.log(
              "Room created, no color assigned yet (waiting for match):",
              message.roomId,
            );
            return {
              ...prev,
              roomId: message.roomId,
              isWaitingForPlayer: true,
            };
          });
          break;

        case "player_assigned":
          setGameState((prev) => {
            console.log(
              "Player assigned color:",
              message.player,
            );
            return {
              ...prev,
              localPlayer: message.player,
              roomId: message.roomId ?? prev.roomId,
              isWaitingForPlayer: false,
            };
          });
          break;

        case "player_joined":
          setGameState((prev) => {
            if (message.player && !prev.localPlayer) {
              return {
                ...prev,
                localPlayer: message.player === "black" ? "black" : "white",
                roomId: message.roomId ?? prev.roomId,
              };
            }
            const isOpponent =
              message.player && message.player !== prev.localPlayer;
            return {
              ...prev,
              roomId: message.roomId ?? prev.roomId,
              opponentName: isOpponent ? message.playerName : prev.opponentName,
              opponentRank: isOpponent ? message.rank : prev.opponentRank,
            };
          });
          break;

        case "game_ready":
          setGameState((prev) => {
            const initialBoard = createStartingBoard();
            const validMoves = getValidMoves(initialBoard, "black");
            const localRole = prev.localPlayer ?? websocketState.playerRole;

            return {
              ...prev,
              board: initialBoard,
              currentPlayer: "black",
              blackScore: 2,
              whiteScore: 2,
              validMoves,
              lastMove: null,
              isGameOver: false,
              winner: null,
              drawOfferedBy: null,
              isWaitingForPlayer: false,
              opponentName:
                localRole === "black"
                  ? message.players.white
                  : message.players.black,
            };
          });
          break;

        case "game_state":
          setGameState((prev) => {
            const updatedBoard = message.gameState.board || prev.board;
            return {
              ...prev,
              ...message.gameState,
              board: updatedBoard,
              gameMode: prev.gameMode,
              localPlayer: prev.localPlayer,
              roomId: prev.roomId,
              isWaitingForPlayer: prev.isWaitingForPlayer,
              opponentName: prev.opponentName,
              opponentRank: prev.opponentRank,
              rankSetType: prev.rankSetType,
            };
          });
          break;

        case "game_restarted":
          setGameState((prev) => {
            const initialBoard = createStartingBoard();
            return {
              ...prev,
              board: initialBoard,
              currentPlayer: "black",
              blackScore: 2,
              whiteScore: 2,
              validMoves: getValidMoves(initialBoard, "black"),
              lastMove: null,
              isGameOver: false,
              winner: null,
              moveHistory: [],
              drawOfferedBy: null,
            };
          });
          break;

        case "player_resigned":
          setGameState((prev) => ({
            ...prev,
            isGameOver: true,
            winner:
              message.player === "black"
                ? "white"
                : message.player === "white"
                  ? "black"
                  : prev.localPlayer,
            drawOfferedBy: null,
          }));
          break;

        case "waiting_for_player":
          setGameState((prev) => ({
            ...prev,
            isWaitingForPlayer: true,
          }));
          break;

        case "draw_offered":
          setGameState((prev) => ({
            ...prev,
            drawOfferedBy: message.player,
          }));
          break;

        case "draw_declined":
          setGameState((prev) => ({
            ...prev,
            drawOfferedBy: null,
          }));
          break;

        case "game_over":
          setGameState((prev) => ({
            ...prev,
            isGameOver: true,
            winner: message.winner,
            drawOfferedBy: null,
          }));
          break;

        case "player_disconnected":
          setGameState((prev) => {
            const newState: RankedMultiplayerGameState = {
              ...prev,
              isGameOver: true,
              winner: prev.localPlayer as "black" | "white" | null,
            };
            return newState;
          });
          break;

        case "error":
          console.error("WebSocket error:", message.message);
          break;
      }
    });

    return unsubscribe;
  }, [onMessage, websocketState.playerRole]);

  const makeMove = useCallback(
    (row: number, col: number) => {
      console.log("Attempting ranked move at", row, col);
      console.log("Current ranked state:", {
        localPlayer: gameState.localPlayer,
        currentPlayer: gameState.currentPlayer,
        validMovesCount: gameState.validMoves.length,
      });

      if (
        gameState.isGameOver ||
        gameState.localPlayer === null ||
        gameState.localPlayer !== gameState.currentPlayer ||
        !gameState.validMoves.some(
          (move) => move.row === row && move.col === col,
        )
      ) {
        console.warn("Invalid move attempt in ranked game");
        return;
      }

      console.log("Sending ranked move to server:", row, col);
      sendMove(row, col);
    },
    [gameState, sendMove],
  );

  const leaveRoom = useCallback(() => {
    disconnect();
    setGameState({
      board: createStartingBoard(),
      currentPlayer: "black",
      blackScore: 2,
      whiteScore: 2,
      validMoves: [],
      lastMove: null,
      isGameOver: false,
      winner: null,
      gameMode: "ranked",
      localPlayer: null,
      opponentName: undefined,
      opponentRank: undefined,
      rankSetType: undefined,
      isWaitingForPlayer: true,
      roomId: null,
      moveHistory: [],
      canUndo: false,
      undosRemaining: 0,
      drawOfferedBy: null,
    });
  }, [disconnect]);

  const restartGame = useCallback(() => {
    sendRestart();
  }, [sendRestart]);

  const resignGame = useCallback(() => {
    sendResign();
  }, [sendResign]);

  const abandonGame = useCallback(() => {
    sendAbandon();
  }, [sendAbandon]);

  const offerDraw = useCallback(() => {
    sendDrawOffer();
  }, [sendDrawOffer]);

  const acceptDraw = useCallback(() => {
    sendAcceptDraw();
  }, [sendAcceptDraw]);

  const declineDraw = useCallback(() => {
    sendDeclineDraw();
  }, [sendDeclineDraw]);

  return {
    gameState,
    makeMove,
    restartGame,
    resignGame,
    abandonGame,
    offerDraw,
    acceptDraw,
    declineDraw,
    joinRandomGame,
    createRoom,
    joinRoom,
    disconnect,
    leaveRoom,
    websocketState,
  };
}
