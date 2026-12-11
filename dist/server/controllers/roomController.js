"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.clearAllRooms = clearAllRooms;
exports.findOrCreateRoom = findOrCreateRoom;
exports.createRoom = createRoom;
exports.joinRoom = joinRoom;
exports.updateGameState = updateGameState;
exports.getRoom = getRoom;
exports.getRoomByPlayerId = getRoomByPlayerId;
exports.removePlayerFromRoom = removePlayerFromRoom;
exports.cleanupRooms = cleanupRooms;
const gameLogic_1 = require("../../shared/gameLogic");
// In-memory database for rooms
const rooms = new Map();
const playerToRoom = new Map();
function generateUniqueRoomId() {
    for (let attempt = 0; attempt < 20; attempt++) {
        const id = (0, gameLogic_1.generateRoomId)();
        if (!rooms.has(id)) {
            return id;
        }
    }
    return `${(0, gameLogic_1.generateRoomId)()}${Date.now().toString(36).slice(-2).toUpperCase()}`;
}
function clearAllRooms() {
    rooms.clear();
    playerToRoom.clear();
}
function assignRandomMatchColors(room) {
    if (room.players.length !== 2) {
        return;
    }
    const firstIsBlack = Math.random() < 0.5;
    room.players[0].color = firstIsBlack ? "black" : "white";
    room.players[1].color = firstIsBlack ? "white" : "black";
}
/**
 * Find a room with matching rank set type and the closest player rank,
 * or create a new room if none is found.
 */
async function findOrCreateRoom(userId, playerName, userRank, rankSetType) {
    // Find rooms with waiting status and matching rank set type
    const availableRooms = [];
    for (const room of rooms.values()) {
        if (room.status === "waiting" &&
            !room.isPrivate &&
            room.rankSetType === rankSetType) {
            availableRooms.push(room);
        }
    }
    // Sort by closest rank
    availableRooms.sort((a, b) => {
        var _a, _b;
        const rankA = ((_a = a.players[0]) === null || _a === void 0 ? void 0 : _a.rank) || 0;
        const rankB = ((_b = b.players[0]) === null || _b === void 0 ? void 0 : _b.rank) || 0;
        return Math.abs(rankA - userRank) - Math.abs(rankB - userRank);
    });
    if (availableRooms.length > 0) {
        // Join room with closest rank
        const room = availableRooms[0];
        const player = {
            id: userId,
            name: playerName,
            rank: userRank,
            color: null,
        };
        room.players.push(player);
        assignRandomMatchColors(room);
        room.status = "active";
        playerToRoom.set(userId, room.roomId);
        console.log(`Player ${playerName || userId} joined room ${room.roomId}`);
        return room;
    }
    else {
        // Create new public matchmaking room
        const roomId = generateUniqueRoomId();
        const player = {
            id: userId,
            name: playerName,
            rank: userRank,
            color: null,
        };
        const room = {
            roomId,
            players: [player],
            rankSetType,
            status: "waiting",
            isPrivate: false,
            gameState: (0, gameLogic_1.createInitialGameState)(),
            createdAt: new Date(),
        };
        rooms.set(roomId, room);
        playerToRoom.set(userId, roomId);
        console.log(`New room ${roomId} created by ${playerName || userId}`);
        return room;
    }
}
/**
 * Create a new private room with a generated ID
 */
function createRoom(userId, playerName, userRank = 1000, rankSetType = "custom") {
    const roomId = generateUniqueRoomId();
    console.log(`Creating new room with ID ${roomId} for player ${playerName || userId}`);
    // No color assigned yet — assigned when second player joins via assignRandomMatchColors
    const player = {
        id: userId,
        name: playerName,
        rank: userRank,
        color: null,
    };
    const room = {
        roomId,
        players: [player],
        rankSetType,
        status: "waiting",
        isPrivate: true,
        gameState: (0, gameLogic_1.createInitialGameState)(),
        createdAt: new Date(),
    };
    rooms.set(roomId, room);
    playerToRoom.set(userId, roomId);
    console.log(`New room ${roomId} created by ${playerName || userId}. Total rooms: ${rooms.size}`);
    return room;
}
/**
 * Join an existing room by ID
 */
function joinRoom(roomId, userId, playerName, userRank = 1000) {
    console.log(`Attempting to join room ${roomId} with player ${playerName || userId}`);
    const room = rooms.get(roomId);
    if (!room) {
        console.error(`Room ${roomId} not found. Available rooms: ${Array.from(rooms.keys()).join(", ")}`);
        throw new Error("Invalid room ID or room is full");
    }
    if (room.status !== "waiting") {
        console.error(`Room ${roomId} is not in waiting status (current: ${room.status})`);
        throw new Error("Invalid room ID or room is full");
    }
    if (room.players.length >= 2) {
        console.error(`Room ${roomId} is already full (${room.players.length} players)`);
        throw new Error("Invalid room ID or room is full");
    }
    const player = {
        id: userId,
        name: playerName,
        rank: userRank,
        color: null,
    };
    room.players.push(player);
    assignRandomMatchColors(room);
    room.status = "active";
    playerToRoom.set(userId, roomId);
    console.log(`Player ${playerName || userId} joined room ${roomId}`);
    return room;
}
/**
 * Update game state with a player's move
 */
function updateGameState(roomId, userId, gameState) {
    const room = rooms.get(roomId);
    if (!room) {
        throw new Error(`Room ${roomId} not found`);
    }
    const player = room.players.find((p) => p.id === userId);
    if (!player) {
        throw new Error(`Player ${userId} not found in room ${roomId}`);
    }
    room.gameState = gameState;
    // Check if game is over and update room status
    if (gameState.isGameOver) {
        room.status = "finished";
    }
    return room;
}
/**
 * Get a room by ID
 */
function getRoom(roomId) {
    return rooms.get(roomId);
}
/**
 * Get a room by player ID
 */
function getRoomByPlayerId(userId) {
    const roomId = playerToRoom.get(userId);
    if (!roomId)
        return undefined;
    return rooms.get(roomId);
}
/**
 * Remove a player from a room
 */
function removePlayerFromRoom(userId) {
    const roomId = playerToRoom.get(userId);
    if (!roomId)
        return;
    const room = rooms.get(roomId);
    if (!room)
        return;
    // Remove player from room
    room.players = room.players.filter((p) => p.id !== userId);
    // If room is empty, remove it
    if (room.players.length === 0) {
        rooms.delete(roomId);
        console.log(`Room ${roomId} removed (empty)`);
    }
    else if (room.status === "active" && !room.gameState.isGameOver) {
        // Only reset an unfinished active room; finished games must stay finished
        room.status = "finished";
    }
    // Remove player from mapping
    playerToRoom.delete(userId);
}
/**
 * Clean up old or inactive rooms
 */
function cleanupRooms() {
    const now = new Date();
    const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);
    for (const [roomId, room] of rooms.entries()) {
        // Remove rooms older than 3 hours
        if (room.createdAt < threeHoursAgo) {
            // Remove player mappings
            for (const player of room.players) {
                playerToRoom.delete(player.id);
            }
            // Remove room
            rooms.delete(roomId);
            console.log(`Room ${roomId} removed (expired)`);
        }
    }
}
