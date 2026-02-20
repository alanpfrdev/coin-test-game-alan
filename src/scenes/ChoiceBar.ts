import * as PIXI from "pixi.js";
import { OptionButton } from "./OptionButton.ts";
import { CoinSide } from "../settings/index.ts";
import type { CoinSide as CoinSideType } from "../settings/types.ts";

const GAP = 100;

export class ChoiceBar extends PIXI.Container {
  private heads!: OptionButton;
  private tails!: OptionButton;

  constructor(onChoice: (side: CoinSideType) => void) {
    super();
    this.heads = new OptionButton("Heads", () => onChoice(CoinSide.HEADS));
    this.tails = new OptionButton("Tails", () => onChoice(CoinSide.TAILS));
    this.heads.position.set(-GAP, 0);
    this.tails.position.set(GAP, 0);
    this.addChild(this.heads);
    this.addChild(this.tails);
  }

  setEnabled(enabled: boolean): void {
    this.heads.setEnabled(enabled);
    this.tails.setEnabled(enabled);
  }
}
