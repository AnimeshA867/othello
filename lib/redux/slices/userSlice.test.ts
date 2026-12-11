import { describe, it, expect } from "vitest";
import userReducer, {
  setUser,
  setGameStats,
  incrementGameStats,
  updateElo,
  setGuest,
  clearUser,
} from "./userSlice";

describe("lib/redux/slices/userSlice", () => {
  it("merges partial game stats with defaults so incrementGameStats never produces NaN", () => {
    let state = userReducer(undefined, { type: "@@INIT" });
    state = userReducer(
      state,
      setGameStats({
        totalGames: 5,
        wins: 3,
        losses: 2,
        draws: 0,
        eloRating: 1250,
        rank: "Novice",
        currentWinStreak: 1,
        longestWinStreak: 2,
      }),
    );

    expect(state.gameStats?.aiGames).toBe(0);
    expect(state.gameStats?.peakEloRating).toBe(1250);

    state = userReducer(
      state,
      incrementGameStats({ won: true, draw: false, mode: "ai" }),
    );
    expect(state.gameStats?.totalGames).toBe(6);
    expect(state.gameStats?.wins).toBe(4);
    expect(state.gameStats?.aiGames).toBe(1);
    expect(state.gameStats?.aiWins).toBe(1);
    expect(state.gameStats?.currentWinStreak).toBe(2);
    expect(Number.isNaN(state.gameStats?.aiGames)).toBe(false);
  });

  it("updates ELO and tracks peakEloRating accurately", () => {
    let state = userReducer(undefined, { type: "@@INIT" });
    state = userReducer(state, setGameStats({ eloRating: 1200 }));

    state = userReducer(state, updateElo({ change: 20, newElo: 1220 }));
    expect(state.gameStats?.eloRating).toBe(1220);
    expect(state.gameStats?.peakEloRating).toBe(1220);

    state = userReducer(state, updateElo({ change: -15, newElo: 1205 }));
    expect(state.gameStats?.eloRating).toBe(1205);
    expect(state.gameStats?.peakEloRating).toBe(1220);
  });

  it("clears previous authenticated user fields when switching to guest mode", () => {
    let state = userReducer(undefined, { type: "@@INIT" });
    state = userReducer(
      state,
      setUser({
        stackId: "stack_123",
        email: "alice@example.com",
        username: "alice",
        displayName: "Alice",
        avatarUrl: null,
        bio: "Strategist",
      }),
    );
    state = userReducer(state, setGameStats({ eloRating: 1500 }));

    state = userReducer(state, setGuest());
    expect(state.isGuest).toBe(true);
    expect(state.stackId).toBeNull();
    expect(state.email).toBeNull();
    expect(state.username).toBeNull();
    expect(state.gameStats).toBeNull();

    state = userReducer(state, clearUser());
    expect(state.isGuest).toBe(false);
  });
});
