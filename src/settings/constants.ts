interface GameConfig {
  readonly WIDTH: number;
  readonly HEIGHT: number;
  readonly BACKGROUND_COLOR: number;
  readonly MIN_SPIN_BEFORE_FINALIZE_MS: number;
}
interface CoinConfig {
  readonly RADIUS: number;
  readonly FLIP_DURATION: number;
  readonly SPIN_SPEED: number;
  readonly FINALIZE_DURATION: number;
  readonly BOUNCE_DURATION: number;
  readonly BOUNCE_HEIGHT: number;
}
interface ButtonConfig {
  readonly WIDTH: number;
  readonly HEIGHT: number;
  readonly COLOR: number;
  readonly HOVER_COLOR: number;
  readonly TEXT_COLOR: number;
  readonly DISABLED_COLOR: number;
}
interface PopupConfig {
  readonly WIDTH: number;
  readonly HEIGHT: number;
  readonly BACKGROUND_COLOR: number;
  readonly WIN_COLOR: number;
  readonly LOSE_COLOR: number;
  readonly DISPLAY_DURATION: number;
}
interface ApiConfig {
  readonly MIN_DELAY: number;
  readonly MAX_DELAY: number;
}

export const GAME_CONFIG: GameConfig = {
  WIDTH: 800,
  HEIGHT: 600,
  BACKGROUND_COLOR: 0x123456,
  MIN_SPIN_BEFORE_FINALIZE_MS: 800,
} as const;

export const API_CONFIG: ApiConfig = {
  MIN_DELAY: 500,
  MAX_DELAY: 1500,
} as const;

export const CoinSide = {
  HEADS: "heads",
  TAILS: "tails",
} as const;

export type CoinSide = (typeof CoinSide)[keyof typeof CoinSide];

export const COIN_CONFIG: CoinConfig = {
  RADIUS: 100,
  FLIP_DURATION: 2000,
  SPIN_SPEED: 0.5,
  FINALIZE_DURATION: 1200,
  BOUNCE_DURATION: 600,
  BOUNCE_HEIGHT: 80,
} as const;

export const BUTTON_CONFIG: ButtonConfig = {
  WIDTH: 180,
  HEIGHT: 80,
  COLOR: 0xe5ff00,
  HOVER_COLOR: 0xcce600,
  TEXT_COLOR: 0x000000,
  DISABLED_COLOR: 0x99aa00,
} as const;

export const POPUP_CONFIG: PopupConfig = {
  WIDTH: 400,
  HEIGHT: 200,
  BACKGROUND_COLOR: 0x34495e,
  WIN_COLOR: 0x1ad623,
  LOSE_COLOR: 0xd63c1a,
  DISPLAY_DURATION: 2500,
} as const;

export const GameState = {
  IDLE: "idle",
  WAITING: "waiting",
  FLIPPING: "flipping",
  SHOWING_RESULT: "showing_result",
} as const;

export type GameState = (typeof GameState)[keyof typeof GameState];
