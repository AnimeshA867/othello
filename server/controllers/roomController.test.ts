import { describe, it, expect, beforeEach } from "vitest";
import {
  createRoom,
  joinRoom,
  findOrCreateRoom,
  getRoom,
  getRoomByPlayerId,
  removePlayerFromRoom,
  updateGameState,
  clearAllRooms,
} from "./roomController";

describe("server/controllers/roomController", () => {
  beforeEach(() => {
    clearAllRooms();
  });

  it("isolates private friend rooms from ranked matchmaking", async () => {
    const privateRoom = createRoom("friend-host", "Alice", 1000, "beginner");
    expect(privateRoom.isPrivate).toBe(true);

    const rankedRoom = await findOrCreateRoom(
      "ranked-player",
      "Bob",
      1000,
      "beginner",
    );
    expect(rankedRoom.roomId).not.toBe(privateRoom.roomId);
    expect(rankedRoom.isPrivate).toBe(false);
    expect(privateRoom.players).toHaveLength(1);
  });

  it("matches ranked players within the same tier and isolates different tiers", async () => {
    const beginnerRoom = await findOrCreateRoom("p1", "Low", 800, "beginner");
    const intermediateRoom = await findOrCreateRoom(
      "p2",
      "Mid",
      1500,
      "intermediate",
    );

    // Intermediate player must match intermediateRoom, not beginnerRoom
    const matched = await findOrCreateRoom(
      "p3",
      "Mid2",
      1550,
      "intermediate",
    );
    expect(matched.roomId).toBe(intermediateRoom.roomId);
    expect(matched.status).toBe("active");
    expect(matched.players).toHaveLength(2);
    expect(beginnerRoom.status).toBe("waiting");

    // Both players assigned distinct valid colors
    const colors = matched.players.map((p) => p.color).sort();
    expect(colors).toEqual(["black", "white"]);
  });

  it("allows joining a private room by ID and rejects full or missing rooms", () => {
    const room = createRoom("host", "Alice");
    const joined = joinRoom(room.roomId, "guest", "Bob");

    expect(joined.status).toBe("active");
    expect(joined.players).toHaveLength(2);
    expect(getRoomByPlayerId("guest")?.roomId).toBe(room.roomId);

    expect(() => joinRoom(room.roomId, "third", "Charlie")).toThrow();
    expect(() => joinRoom("NOPE99", "third", "Charlie")).toThrow();
  });

  it("does not recycle a finished room back into waiting matchmaking when a player leaves", async () => {
    await findOrCreateRoom("p1", "Alice", 1200, "intermediate");
    const room = await findOrCreateRoom("p2", "Bob", 1220, "intermediate");
    expect(room.status).toBe("active");

    // Finish the game
    updateGameState(room.roomId, "p1", {
      ...room.gameState,
      isGameOver: true,
      winner: "black",
    });
    expect(room.status).toBe("finished");

    // One player leaves
    removePlayerFromRoom("p1");
    expect(getRoom(room.roomId)?.status).toBe("finished");

    // A new ranked player must NOT be matched into the finished room
    const newMatch = await findOrCreateRoom(
      "p3",
      "Charlie",
      1210,
      "intermediate",
    );
    expect(newMatch.roomId).not.toBe(room.roomId);

    // When last player leaves, room is deleted
    removePlayerFromRoom("p2");
    expect(getRoom(room.roomId)).toBeUndefined();
  });
});
