import "./style.css";
import * as PIXI from "pixi.js";
import { Session } from "./scenes/index.ts";
import { AudioManager } from "./shared/index.ts";
import { GAME_CONFIG } from "./settings/index.ts";

async function bootstrap() {
  await Promise.all([
    PIXI.Assets.load([
      { alias: "coin-spritesheet", src: "/assets/sprite.json" },
    ]),
    AudioManager.load(),
  ]);

  const app = new PIXI.Application();
  await app.init({
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: GAME_CONFIG.BACKGROUND_COLOR,
    resolution: window.devicePixelRatio || 1,
    autoDensity: true,
  });

  const root = document.querySelector<HTMLDivElement>("#app")!;
  root.appendChild(app.canvas);

  const session = new Session(app);

  window.addEventListener("beforeunload", () => {
    session.destroy();
    app.destroy(true);
  });
}

bootstrap().catch((err) => {
  console.error("Failed to initialize game:", err);
});
