import * as PIXI from "pixi.js";
import { Loader } from "./Loader.ts";
import { OutcomePanel } from "./OutcomePanel.ts";

const LOADER_INSET = 50;

export class Overlay extends PIXI.Container {
  private loader!: Loader;
  private outcome!: OutcomePanel;

  constructor() {
    super();
    this.loader = new Loader();
    this.outcome = new OutcomePanel();
    this.addChild(this.loader);
    this.addChild(this.outcome);
  }

  layout(w: number, h: number): void {
    this.loader.position.set(w - LOADER_INSET, LOADER_INSET);
    this.outcome.position.set(w / 2, h * 0.12);
  }

  showLoader(): void {
    this.loader.show();
  }

  hideLoader(): void {
    this.loader.hide();
  }

  showResult(won: boolean): void {
    this.outcome.show(won);
  }

  update(delta: number): void {
    this.loader.update(delta);
    this.outcome.update(delta);
  }
}
