"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const ws_1 = require("ws");
const uuid_1 = require("uuid");
const roomController_1 = require("./controllers/roomController");
const gameLogic_1 = require("../shared/gameLogic");
const gameLogic_2 = require("../shared/gameLogic");
class EnhancedOthelloWebSocketServer {
    constructor(serverOrPort = 3003) {
        this.playerConnections = new Map();
        if (typeof serverOrPort === "number") {
            // Use port number
            const port = serverOrPort;
            this.wss = new ws_1.WebSocketServer({ port, host: "0.0.0.0" });
            console.log(`Enhanced WebSocket server running on port ${port}`);
        }
        else {
            // Use HTTP server
            this.wss = new ws_1.WebSocketServer({ server: serverOrPort });
            console.log(`Enhanced WebSocket server attached to HTTP server`);
        }
        this.wss.on("connection", (ws) => {
            console.log("New client connected");
            // Assign a unique ID to this connection for tracking
            const connectionId = (0, uuid_1.v4)().substring(0, 8);
            console.log(`Assigned connection ID: ${connectionId}`);
            ws.on("message", async (data) => {
                try {
                    const message = JSON.parse(data.toString());
                    console.log(`[${connectionId}] Received message: ${JSON.stringify(message)}`);
                    await this.handleMessage(ws, message);
                }
                catch (error) {
                    console.error(`[${connectionId}] Failed to parse message:`, error);
                    this.sendError(ws, "Invalid message format");
                }
            });
            ws.on("close", () => {
                console.log("Client disconnected");
                this.handleDisconnect(ws);
            });
            ws.on("error", (error) => {
                console.error("WebSocket error:", error);
            });
        });
        // Clean up old rooms every hour
        setInterval(() => {
            (0, roomController_1.cleanupRooms)();
        }, 60 * 60 * 1000);
    }
    async handleMessage(ws, message) {
        console.log(`Received message: ${message.type}`);
        switch (message.type) {
            // Existing handlers
            case "create_room":
                this.createRoom(ws, message.playerName);
                break;
            case "join_room":
                this.joinRoom(ws, message.roomId, message.playerName);
                break;
            case "make_move":
                this.makeMove(ws, message.row, message.col);
                break;
            case "restart_game":
                this.restartGame(ws);
                break;
            case "resign_game":
                this.resignGame(ws);
                break;
            case "offer_draw":
                this.offerDraw(ws);
                break;
            case "accept_draw":
                this.acceptDraw(ws);
                break;
            case "decline_draw":
                this.declineDraw(ws);
                break;
            case "offer_rematch":
                console.log("This is working.");
                this.offerRematch(ws);
                break;
            case "accept_rematch":
                this.acceptRematch(ws);
                break;
            case "decline_rematch":
                this.declineRematch(ws);
                break;
            case "send_chat_message":
                this.handleChatMessage(ws, message.message, message.senderName);
                break;
            // New handlers for ranked matchmaking
            case "join_random":
                await this.joinRandom(ws, message.rankSetType, message.rank, message.playerName);
                break;
            case "get_room_info":
                this.getRoomInfo(ws, message.roomId);
                break;
            default:
                this.sendError(ws, `Unknown message type: ${message.type}`);
        }
    }
    cleanupExistingPlayer(ws) {
        if (ws.playerId) {
            (0, roomController_1.removePlayerFromRoom)(ws.playerId);
            this.playerConnections.delete(ws.playerId);
            ws.playerId = undefined;
        }
    }
    createRoom(ws, playerName) {
        this.cleanupExistingPlayer(ws);
        const playerId = (0, uuid_1.v4)();
        try {
            const room = (0, roomController_1.createRoom)(playerId, playerName);
            ws.playerId = playerId;
            this.playerConnections.set(playerId, ws);
            this.sendMessage(ws, {
                type: "room_created",
                roomId: room.roomId,
                player: null,
            });
            this.sendMessage(ws, {
                type: "waiting_for_player",
            });
        }
        catch (error) {
            console.error("Error creating room:", error);
            this.sendError(ws, "Failed to create room");
        }
    }
    joinRoom(ws, roomId, playerName) {
        this.cleanupExistingPlayer(ws);
        const playerId = (0, uuid_1.v4)();
        try {
            const room = (0, roomController_1.joinRoom)(roomId, playerId, playerName);
            ws.playerId = playerId;
            this.playerConnections.set(playerId, ws);
            // Find the joining player to get their assigned color
            const joiningPlayer = room.players.find((p) => p.id === playerId);
            const joiningColor = (joiningPlayer === null || joiningPlayer === void 0 ? void 0 : joiningPlayer.color) || "white";
            const waitingPlayer = room.players.find((p) => p.id !== playerId);
            if (waitingPlayer) {
                const waitingSocket = this.playerConnections.get(waitingPlayer.id);
                if (waitingSocket) {
                    this.sendMessage(waitingSocket, {
                        type: "player_assigned",
                        roomId: room.roomId,
                        player: waitingPlayer.color,
                    });
                }
            }
            // Send confirmation to the joining player
            this.sendMessage(ws, {
                type: "player_joined",
                player: joiningColor,
                roomId: room.roomId,
                playerName,
            });
            this.sendMessage(ws, {
                type: "player_assigned",
                roomId: room.roomId,
                player: joiningColor,
            });
            // Send game state to the joining player
            this.sendMessage(ws, {
                type: "game_state",
                gameState: room.gameState,
            });
            // Find players by color for game_ready
            const blackPlayer = room.players.find((p) => p.color === "black");
            const whitePlayer = room.players.find((p) => p.color === "white");
            // Notify both players that the game is ready
            this.broadcastToRoom(room.roomId, {
                type: "game_ready",
                roomId: room.roomId,
                players: {
                    black: (blackPlayer === null || blackPlayer === void 0 ? void 0 : blackPlayer.name) || "Player 1",
                    white: (whitePlayer === null || whitePlayer === void 0 ? void 0 : whitePlayer.name) || "Player 2",
                },
            });
            console.log(`Player ${playerName || playerId} joined room ${roomId}`);
        }
        catch (error) {
            console.error(`Error joining room ${roomId}:`, error);
            this.sendError(ws, error instanceof Error ? error.message : "Failed to join room");
        }
    }
    async joinRandom(ws, rankSetType, rank, playerName) {
        // Validate rank set type before registering player
        if (!(0, gameLogic_1.isValidRankSetType)(rankSetType)) {
            this.sendError(ws, "Invalid rank set type");
            return;
        }
        this.cleanupExistingPlayer(ws);
        const playerId = (0, uuid_1.v4)();
        try {
            // Find or create a room with matching rank set type
            const room = await (0, roomController_1.findOrCreateRoom)(playerId, playerName, rank || 1000, rankSetType);
            ws.playerId = playerId;
            this.playerConnections.set(playerId, ws);
            // If room is in waiting status, this is the first player
            if (room.status === "waiting") {
                this.sendMessage(ws, {
                    type: "room_created",
                    roomId: room.roomId,
                    player: null,
                });
                this.sendMessage(ws, {
                    type: "waiting_for_player",
                });
                console.log(`Player ${playerName || playerId} waiting in room ${room.roomId}`);
            }
            else {
                // If room is active, this is the second player
                const joiningPlayer = room.players.find((p) => p.id === playerId);
                const joiningColor = (joiningPlayer === null || joiningPlayer === void 0 ? void 0 : joiningPlayer.color) || "white";
                const waitingPlayer = room.players.find((p) => p.id !== playerId);
                if (waitingPlayer) {
                    const waitingSocket = this.playerConnections.get(waitingPlayer.id);
                    if (waitingSocket) {
                        this.sendMessage(waitingSocket, {
                            type: "player_assigned",
                            roomId: room.roomId,
                            player: waitingPlayer.color,
                        });
                    }
                }
                // Send confirmation to the joining player
                this.sendMessage(ws, {
                    type: "player_joined",
                    player: joiningColor,
                    roomId: room.roomId,
                    playerName,
                });
                this.sendMessage(ws, {
                    type: "player_assigned",
                    roomId: room.roomId,
                    player: joiningColor,
                });
                // Send game state to the joining player
                this.sendMessage(ws, {
                    type: "game_state",
                    gameState: room.gameState,
                });
                // Find players by color for game_ready
                const blackPlayer = room.players.find((p) => p.color === "black");
                const whitePlayer = room.players.find((p) => p.color === "white");
                // Notify both players that the game is ready
                this.broadcastToRoom(room.roomId, {
                    type: "game_ready",
                    roomId: room.roomId,
                    players: {
                        black: (blackPlayer === null || blackPlayer === void 0 ? void 0 : blackPlayer.name) || "Player 1",
                        white: (whitePlayer === null || whitePlayer === void 0 ? void 0 : whitePlayer.name) || "Player 2",
                    },
                });
                console.log(`Player ${playerName || playerId} matched in room ${room.roomId}`);
            }
        }
        catch (error) {
            console.error("Error finding/creating room:", error);
            this.sendError(ws, "Failed to find or create room");
        }
    }
    makeMove(ws, row, col) {
        const playerId = ws.playerId;
        if (!playerId) {
            this.sendError(ws, "Player ID not found");
            return;
        }
        try {
            // Get the room for this player
            const room = (0, roomController_1.getRoomByPlayerId)(playerId);
            if (!room) {
                this.sendError(ws, "Room not found");
                return;
            }
            if (room.status !== "active" || room.gameState.isGameOver) {
                this.sendError(ws, "Game is not active");
                return;
            }
            // Check if it's this player's turn
            const player = room.players.find((p) => p.id === playerId);
            if (!player) {
                this.sendError(ws, "Player not found in room");
                return;
            }
            if (player.color !== room.gameState.currentPlayer) {
                this.sendError(ws, "Not your turn");
                return;
            }
            // Validate the move
            if (!(0, gameLogic_1.isValidMove)(room.gameState, row, col)) {
                this.sendError(ws, "Invalid move");
                return;
            }
            // Make the move
            const newGameState = (0, gameLogic_1.makeMove)(room.gameState, row, col);
            // Update room with new game state
            (0, roomController_1.updateGameState)(room.roomId, playerId, newGameState);
            // Broadcast the move to all players in the room
            this.broadcastToRoom(room.roomId, {
                type: "move_made",
                row,
                col,
                player: player.color,
            });
            // Broadcast the updated game state
            this.broadcastToRoom(room.roomId, {
                type: "game_state",
                gameState: newGameState,
            });
            // If the game is over, broadcast game over message
            if (newGameState.isGameOver) {
                this.broadcastToRoom(room.roomId, {
                    type: "game_over",
                    winner: newGameState.winner,
                    blackScore: newGameState.blackScore,
                    whiteScore: newGameState.whiteScore,
                });
            }
            console.log(`Player ${player.name || playerId} made move at ${row},${col} in room ${room.roomId}`);
        }
        catch (error) {
            console.error("Error making move:", error);
            this.sendError(ws, "Failed to make move");
        }
    }
    restartGame(ws) {
        const playerId = ws.playerId;
        if (!playerId)
            return;
        const room = (0, roomController_1.getRoomByPlayerId)(playerId);
        if (!room || room.players.length < 2) {
            this.sendError(ws, "Cannot restart game");
            return;
        }
        room.gameState = (0, gameLogic_2.createInitialGameState)();
        room.status = "active";
        this.broadcastToRoom(room.roomId, {
            type: "game_restarted",
        });
        this.broadcastToRoom(room.roomId, {
            type: "game_state",
            gameState: room.gameState,
        });
    }
    getRoomInfo(ws, roomId) {
        try {
            const room = (0, roomController_1.getRoom)(roomId);
            if (!room) {
                this.sendError(ws, "Room not found");
                return;
            }
            if (room.status !== "active" || room.gameState.isGameOver) {
                this.sendError(ws, "Game is not active");
                return;
            }
            this.sendMessage(ws, {
                type: "room_info",
                roomId: room.roomId,
                status: room.status,
                players: room.players.map((p) => ({
                    id: p.id,
                    name: p.name,
                    color: p.color,
                    rank: p.rank,
                })),
                rankSetType: room.rankSetType,
                createdAt: room.createdAt,
            });
        }
        catch (error) {
            console.error("Error getting room info:", error);
            this.sendError(ws, "Failed to get room info");
        }
    }
    resignGame(ws) {
        const playerId = ws.playerId;
        if (!playerId)
            return;
        const room = (0, roomController_1.getRoomByPlayerId)(playerId);
        if (!room) {
            this.sendError(ws, "Room not found");
            return;
        }
        if (room.status !== "active" || room.gameState.isGameOver) {
            return;
        }
        const player = room.players.find((p) => p.id === playerId);
        if (!player || !player.color)
            return;
        const winner = player.color === "black" ? "white" : "black";
        room.gameState = {
            ...room.gameState,
            isGameOver: true,
            winner,
            validMoves: [],
            drawOfferedBy: null,
            rematchOfferedBy: null,
        };
        room.status = "finished";
        this.broadcastToRoom(room.roomId, {
            type: "player_resigned",
            player: player.color,
        });
        this.broadcastToRoom(room.roomId, {
            type: "game_over",
            winner,
            blackScore: room.gameState.blackScore,
            whiteScore: room.gameState.whiteScore,
            reason: "resignation",
        });
        this.broadcastToRoom(room.roomId, {
            type: "game_state",
            gameState: room.gameState,
        });
    }
    offerDraw(ws) {
        const playerId = ws.playerId;
        if (!playerId)
            return;
        const room = (0, roomController_1.getRoomByPlayerId)(playerId);
        if (!room || room.status !== "active" || room.gameState.isGameOver) {
            this.sendError(ws, "Room not found or game is not active");
            return;
        }
        const roomId = room.roomId;
        const player = room.players.find((p) => p.id === playerId);
        if (!player || !player.color)
            return;
        room.gameState = {
            ...room.gameState,
            drawOfferedBy: player.color,
        };
        this.broadcastToRoom(roomId, {
            type: "draw_offered",
            player: player.color,
        });
    }
    acceptDraw(ws) {
        const playerId = ws.playerId;
        if (!playerId)
            return;
        const room = (0, roomController_1.getRoomByPlayerId)(playerId);
        if (!room || room.status !== "active" || room.gameState.isGameOver) {
            this.sendError(ws, "Room not found or game is not active");
            return;
        }
        const roomId = room.roomId;
        const player = room.players.find((p) => p.id === playerId);
        if (!player || !player.color)
            return;
        // Verify there's an active draw offer and it wasn't made by this player
        if (!room.gameState.drawOfferedBy ||
            room.gameState.drawOfferedBy === player.color) {
            return;
        }
        // End the game in a draw
        room.gameState = {
            ...room.gameState,
            isGameOver: true,
            winner: "draw",
            validMoves: [],
            drawOfferedBy: null,
        };
        room.status = "finished";
        this.broadcastToRoom(roomId, {
            type: "game_over",
            winner: "draw",
            blackScore: room.gameState.blackScore,
            whiteScore: room.gameState.whiteScore,
            reason: "agreement",
        });
        this.broadcastToRoom(roomId, {
            type: "game_state",
            gameState: room.gameState,
        });
    }
    declineDraw(ws) {
        const playerId = ws.playerId;
        if (!playerId)
            return;
        const room = (0, roomController_1.getRoomByPlayerId)(playerId);
        if (!room) {
            this.sendError(ws, "Room not found");
            return;
        }
        const player = room.players.find((p) => p.id === playerId);
        if (!player)
            return;
        room.gameState = {
            ...room.gameState,
            drawOfferedBy: null,
        };
        this.broadcastToRoom(room.roomId, {
            type: "draw_declined",
            player: player.color,
        });
    }
    offerRematch(ws) {
        const playerId = ws.playerId;
        if (!playerId)
            return;
        const room = (0, roomController_1.getRoomByPlayerId)(playerId);
        if (!room || room.players.length < 2) {
            this.sendError(ws, "Room not found");
            return;
        }
        const player = room.players.find((p) => p.id === playerId);
        if (!player || !player.color)
            return;
        room.gameState = {
            ...room.gameState,
            rematchOfferedBy: player.color,
        };
        this.broadcastToRoom(room.roomId, {
            type: "rematch_offered",
            player: player.color,
        });
    }
    acceptRematch(ws) {
        const playerId = ws.playerId;
        if (!playerId)
            return;
        const room = (0, roomController_1.getRoomByPlayerId)(playerId);
        if (!room || room.players.length < 2) {
            this.sendError(ws, "Room not found");
            return;
        }
        const roomId = room.roomId;
        const player = room.players.find((p) => p.id === playerId);
        if (!player || !player.color)
            return;
        if (!room.gameState.rematchOfferedBy ||
            room.gameState.rematchOfferedBy === player.color) {
            return;
        }
        room.gameState = (0, gameLogic_2.createInitialGameState)();
        room.status = "active";
        this.broadcastToRoom(roomId, {
            type: "game_restarted",
        });
        const blackPlayer = room.players.find((p) => p.color === "black");
        const whitePlayer = room.players.find((p) => p.color === "white");
        this.broadcastToRoom(room.roomId, {
            type: "game_ready",
            roomId: room.roomId,
            players: {
                black: (blackPlayer === null || blackPlayer === void 0 ? void 0 : blackPlayer.name) || "Player 1",
                white: (whitePlayer === null || whitePlayer === void 0 ? void 0 : whitePlayer.name) || "Player 2",
            },
        });
        this.broadcastToRoom(roomId, {
            type: "game_state",
            gameState: room.gameState,
        });
    }
    declineRematch(ws) {
        const playerId = ws.playerId;
        if (!playerId)
            return;
        const room = (0, roomController_1.getRoomByPlayerId)(playerId);
        if (!room) {
            this.sendError(ws, "Room not found");
            return;
        }
        const player = room.players.find((p) => p.id === playerId);
        if (!player)
            return;
        room.gameState = {
            ...room.gameState,
            rematchOfferedBy: null,
        };
        this.broadcastToRoom(room.roomId, {
            type: "rematch_declined",
            player: player.color,
        });
    }
    handleChatMessage(ws, message, senderName) {
        const playerId = ws.playerId;
        if (!playerId)
            return;
        if (typeof message !== "string")
            return;
        const trimmed = message.trim();
        if (!trimmed || trimmed.length > 500) {
            this.sendError(ws, "Chat message must be between 1 and 500 characters");
            return;
        }
        const room = (0, roomController_1.getRoomByPlayerId)(playerId);
        if (!room) {
            this.sendError(ws, "Room not found");
            return;
        }
        const player = room.players.find((p) => p.id === playerId);
        if (!player) {
            this.sendError(ws, "Player not found in room");
            return;
        }
        this.broadcastToRoom(room.roomId, {
            type: "chat_message",
            message: trimmed,
            sender: player.color,
            senderName: (senderName || player.name || "Anonymous").slice(0, 50),
            timestamp: Date.now(),
        });
    }
    handleDisconnect(ws) {
        const playerId = ws.playerId;
        if (!playerId) {
            return;
        }
        try {
            const room = (0, roomController_1.getRoomByPlayerId)(playerId);
            if (!room) {
                this.playerConnections.delete(playerId);
                return;
            }
            const player = room.players.find((p) => p.id === playerId);
            if (!player) {
                this.playerConnections.delete(playerId);
                return;
            }
            // If game is active and not already over, notify the other player and finish game
            if (room.status === "active" && !room.gameState.isGameOver) {
                this.broadcastToRoom(room.roomId, {
                    type: "player_disconnected",
                    player: player.color,
                    name: player.name,
                });
                const otherPlayer = room.players.find((p) => p.id !== playerId);
                if (otherPlayer) {
                    room.gameState = {
                        ...room.gameState,
                        isGameOver: true,
                        winner: otherPlayer.color,
                        validMoves: [],
                    };
                    room.status = "finished";
                    this.broadcastToRoom(room.roomId, {
                        type: "game_over",
                        winner: otherPlayer.color,
                        blackScore: room.gameState.blackScore,
                        whiteScore: room.gameState.whiteScore,
                        reason: "disconnect",
                    });
                }
            }
            (0, roomController_1.removePlayerFromRoom)(playerId);
            this.playerConnections.delete(playerId);
        }
        catch (error) {
            console.error("Error handling disconnect:", error);
        }
    }
    sendMessage(ws, message) {
        if (ws.readyState === ws_1.WebSocket.OPEN) {
            try {
                console.log(`Sending message: ${JSON.stringify(message)}`);
                ws.send(JSON.stringify(message));
            }
            catch (error) {
                console.error(`Error sending message: ${error}`);
            }
        }
        else {
            console.warn(`Cannot send message, socket is not open (readyState=${ws.readyState}): ${JSON.stringify(message)}`);
        }
    }
    sendError(ws, message) {
        this.sendMessage(ws, { type: "error", message });
    }
    broadcastToRoom(roomId, message) {
        const room = (0, roomController_1.getRoom)(roomId);
        if (!room)
            return;
        const payload = JSON.stringify(message);
        for (const player of room.players) {
            const socket = this.playerConnections.get(player.id);
            if (socket && socket.readyState === ws_1.WebSocket.OPEN) {
                socket.send(payload);
            }
        }
    }
}
// Start the server when this file is run directly
if (require.main === module) {
    const port = process.env.PORT ? parseInt(process.env.PORT) : 3003;
    new EnhancedOthelloWebSocketServer(port);
}
exports.default = EnhancedOthelloWebSocketServer;
