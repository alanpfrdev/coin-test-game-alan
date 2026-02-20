type SoundType = "flip" | "win" | "lose";

class AudioController {
  private clips: Map<SoundType, HTMLAudioElement> = new Map();
  private ready = false;
  private level = 0.5;

  async load(): Promise<void> {
    const entries: Array<{ type: SoundType; path: string }> = [
      { type: "flip", path: "/sounds/flip.mp3" },
      { type: "win", path: "/sounds/win.mp3" },
      { type: "lose", path: "/sounds/lose.mp3" },
    ];

    const ctrl = this;
    await Promise.all(
      entries.map(
        ({ type, path }) =>
          new Promise<void>((resolve) => {
            const a = new Audio(path);
            a.preload = "auto";
            const done = () => {
              a.removeEventListener("canplaythrough", done);
              a.removeEventListener("error", fail);
              ctrl.clips.set(type, a);
              resolve();
            };
            const fail = () => {
              a.removeEventListener("canplaythrough", done);
              a.removeEventListener("error", fail);
              console.warn(`Sound failed to load: ${type}`);
              ctrl.clips.set(type, new Audio());
              resolve();
            };
            a.addEventListener("canplaythrough", done, { once: true });
            a.addEventListener("error", fail, { once: true });
            a.load();
          }),
      ),
    );

    this.ready = true;
  }

  play(type: SoundType): void {
    if (!this.ready) return;
    const clip = this.clips.get(type);
    if (clip?.src) {
      const dup = clip.cloneNode(true) as HTMLAudioElement;
      dup.volume = this.level;
      dup.play().catch(() => {});
    }
  }

  setVolume(vol: number): void {
    this.level = Math.max(0, Math.min(1, vol));
    this.clips.forEach((c) => (c.volume = this.level));
  }
}

export const AudioManager = new AudioController();
