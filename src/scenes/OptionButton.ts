import * as PIXI from "pixi.js";
import { BUTTON_CONFIG } from "../settings/index.ts";

type VisualState = "idle" | "hover" | "disabled";

export class OptionButton extends PIXI.Container {
  private panel!: PIXI.Graphics;
  private labelNode!: PIXI.Text;
  private locked = false;
  private readonly action: () => void;

  constructor(labelText: string, onPress: () => void) {
    super();
    this.action = onPress;

    this.buildPanel();
    this.buildLabel(labelText);
    this.applyVisualState("idle");
    this.bindPointer();
  }

  private buildPanel(): void {
    this.panel = new PIXI.Graphics();
    this.addChild(this.panel);
  }

  private paintPanel(fill: number): void {
    const { WIDTH, HEIGHT } = BUTTON_CONFIG;
    this.panel.clear();
    this.panel.roundRect(-WIDTH / 2, -HEIGHT / 2, WIDTH, HEIGHT, 10);
    this.panel.fill(fill);
  }

  private buildLabel(labelText: string): void {
    this.labelNode = new PIXI.Text({
      text: labelText,
      style: {
        fontSize: 24,
        fill: BUTTON_CONFIG.TEXT_COLOR,
        fontWeight: "bold",
        fontFamily: "Arial, sans-serif",
      },
    });
    this.labelNode.anchor.set(0.5);
    this.addChild(this.labelNode);
  }

  private applyVisualState(state: VisualState): void {
    const cfg = BUTTON_CONFIG;
    if (state === "disabled") {
      this.paintPanel(cfg.DISABLED_COLOR);
      this.scale.set(1);
      this.alpha = 0.3;
      this.cursor = "not-allowed";
      return;
    }
    if (state === "hover") {
      this.paintPanel(cfg.HOVER_COLOR);
      this.scale.set(1.05);
      this.alpha = 1;
      this.cursor = "pointer";
      return;
    }
    this.paintPanel(cfg.COLOR);
    this.scale.set(1);
    this.alpha = 1;
    this.cursor = "pointer";
  }

  private bindPointer(): void {
    this.eventMode = "static";
    this.on("pointerover", () => {
      this.applyVisualState(this.locked ? "disabled" : "hover");
    });
    this.on("pointerout", () => {
      this.applyVisualState(this.locked ? "disabled" : "idle");
    });
    this.on("pointertap", () => {
      if (!this.locked) this.action();
    });
  }

  setEnabled(enabled: boolean): void {
    this.locked = !enabled;
    this.applyVisualState(this.locked ? "disabled" : "idle");
  }
}
