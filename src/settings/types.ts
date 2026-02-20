import type { CoinSide, GameState } from "./constants.ts";

export interface CoinFlipResponse {
  result: CoinSide;
}

export type ScreenOrientation = "portrait" | "landscape";
export type { CoinSide, GameState };
