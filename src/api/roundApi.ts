import { sleep } from "../shared/index.ts";
import { API_CONFIG, CoinSide } from "../settings/index.ts";
import type { CoinFlipResponse } from "../settings/types.ts";

export class RoundApi {
  static async flipCoin(): Promise<CoinFlipResponse> {
    const ms = this.randomDelay();
    await sleep(ms);
    const result = Math.random() < 0.5 ? CoinSide.HEADS : CoinSide.TAILS;
    return { result };
  }

  private static randomDelay(): number {
    return Math.floor(
      Math.random() * (API_CONFIG.MAX_DELAY - API_CONFIG.MIN_DELAY) +
        API_CONFIG.MIN_DELAY,
    );
  }
}
