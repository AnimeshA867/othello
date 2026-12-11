import { describe, it, expect } from "vitest";
import gameReducer, {
  setGameMode,
  setGameType,
  setDifficulty,
  setOpponent,
  offerDraw,
  receiveDrawOffer,
  cancelDrawOffer,
  resetGame,
} from "./gameSlice";

describe("lib/redux/slices/gameSlice", () => {
  it("preserves opponent ELO of 0 instead of coercing to null", () => {
    let state = gameReducer(undefined, { type: "@@INIT" });
    state = gameReducer(state, setOpponent({ name: "NoviceBot", elo: 0 }));
    expect(state.opponentName).toBe("NoviceBot");
    expect(state.opponentElo).toBe(0);
  });

  it("resets transient match fields while preserving mode, gameType, and difficulty", () => {
    let state = gameReducer(undefined, { type: "@@INIT" });
    state = gameReducer(state, setGameMode("multiplayer"));
    state = gameReducer(state, setGameType("ranked"));
    state = gameReducer(state, setDifficulty("hard"));
    state = gameReducer(state, offerDraw());
    state = gameReducer(state, receiveDrawOffer());

    state = gameReducer(state, resetGame());
    expect(state.mode).toBe("multiplayer");
    expect(state.gameType).toBe("ranked");
    expect(state.difficulty).toBe("hard");
    expect(state.drawOfferedByPlayer).toBe(false);
    expect(state.drawOfferedByOpponent).toBe(false);
  });

  it("cancels both player and opponent draw offers", () => {
    let state = gameReducer(undefined, { type: "@@INIT" });
    state = gameReducer(state, offerDraw());
    state = gameReducer(state, receiveDrawOffer());
    state = gameReducer(state, cancelDrawOffer());
    expect(state.drawOfferedByPlayer).toBe(false);
    expect(state.drawOfferedByOpponent).toBe(false);
  });
});
