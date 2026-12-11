import { COMPRESSOR, resolveRecipe, type SoundName } from "./recipes";

export type { SoundName } from "./recipes";

/** Master volume (HookPost: VOL = 1). */
export const VOL = 1;
/** localStorage key for the mute preference (HookPost: hookpost-sound). Values: "on" | "off". */
export const SOUND_STORAGE_KEY = "hookpost-sound";
/** Hover sounds are throttled to at most one per 70 ms. */
export const HOVER_THROTTLE_MS = 70;

type Listener = () => void;

/**
 * Singleton Web Audio engine.
 *  - one interactive AudioContext -> master GainNode -> DynamicsCompressor -> destination
 *  - context is created lazily on the first user gesture (no autoplay warnings)
 *  - reference-counted listeners: attach() may be called many times (React Strict Mode),
 *    listeners are registered once and removed when the last consumer detaches
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private muted = false;
  private mutedRead = false;
  private lastHover = 0;
  private refs = 0;
  private subs = new Set<Listener>();
  private removeListeners: (() => void) | null = null;

  /* ---------- external-store API (for useSyncExternalStore) ---------- */
  subscribe = (fn: Listener): (() => void) => {
    this.subs.add(fn);
    return () => this.subs.delete(fn);
  };
  getMuted = (): boolean => {
    if (!this.mutedRead && typeof window !== "undefined") {
      this.mutedRead = true;
      try {
        this.muted = window.localStorage.getItem(SOUND_STORAGE_KEY) === "off";
      } catch {
        this.muted = false;
      }
    }
    return this.muted;
  };
  getServerMuted = (): boolean => false;

  private emit() {
    this.subs.forEach((fn) => fn());
  }

  /* ---------- audio graph ---------- */
  private ensureContext(): AudioContext | null {
    if (this.ctx) return this.ctx;
    if (typeof window === "undefined") return null;
    const AC: typeof AudioContext | undefined =
      window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    const ctx = new AC({ latencyHint: "interactive" });
    const master = ctx.createGain();
    master.gain.value = 0.8; // Increased master output for more noticeable UI sounds; original recipes remain unchanged.
    const comp = ctx.createDynamicsCompressor();
    if (COMPRESSOR) {
      const c = COMPRESSOR;
      if (c.threshold !== undefined) comp.threshold.value = c.threshold;
      if (c.knee !== undefined) comp.knee.value = c.knee;
      if (c.ratio !== undefined) comp.ratio.value = c.ratio;
      if (c.attack !== undefined) comp.attack.value = c.attack;
      if (c.release !== undefined) comp.release.value = c.release;
    }
    master.connect(comp);
    comp.connect(ctx.destination);
    this.ctx = ctx;
    this.master = master;
    return ctx;
  }

  private resume() {
    const ctx = this.ctx;
    if (ctx && ctx.state === "suspended") ctx.resume().catch(() => undefined);
  }

  /** Called on the first user gesture: creates + resumes the context (unless muted). */
  private unlock = () => {
    if (this.getMuted()) return;
    this.ensureContext();
    this.resume();
  };

  private onVisibility = () => {
    const ctx = this.ctx;
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => undefined);
    else if (!this.getMuted()) this.resume();
  };

  /** Register global listeners once. Returns a detach function. */
  attach(): () => void {
    this.refs += 1;
    if (this.refs === 1 && typeof window !== "undefined") {
      const opts: AddEventListenerOptions = { passive: true };
      window.addEventListener("pointerdown", this.unlock, opts);
      window.addEventListener("keydown", this.unlock, opts);
      window.addEventListener("touchstart", this.unlock, opts);
      document.addEventListener("visibilitychange", this.onVisibility);
      this.removeListeners = () => {
        window.removeEventListener("pointerdown", this.unlock);
        window.removeEventListener("keydown", this.unlock);
        window.removeEventListener("touchstart", this.unlock);
        document.removeEventListener("visibilitychange", this.onVisibility);
      };
    }
    let done = false;
    return () => {
      if (done) return;
      done = true;
      this.refs = Math.max(0, this.refs - 1);
      if (this.refs === 0) {
        this.removeListeners?.();
        this.removeListeners = null;
        const ctx = this.ctx;
        this.ctx = null;
        this.master = null;
        ctx?.close().catch(() => undefined);
      }
    };
  }

  /* ---------- playback ---------- */
  play = (name: SoundName): void => {
    if (this.getMuted() || (typeof document !== "undefined" && document.hidden)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    this.resume();
    try {
      resolveRecipe(name)(ctx, this.master, ctx.currentTime);
    } catch {
      /* a failing recipe must never break the UI */
    }
  };

  /** Hover tick, throttled to one per 70 ms. */
  hover = (): void => {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    if (now - this.lastHover < HOVER_THROTTLE_MS) return;
    this.lastHover = now;
    this.play("tick");
  };

  setMuted = (muted: boolean): void => {
    this.getMuted();
    this.muted = muted;
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, muted ? "off" : "on");
    } catch {
      /* storage unavailable: keep in-memory state */
    }
    if (muted) this.ctx?.suspend().catch(() => undefined);
    else {
      this.ensureContext();
      this.resume();
    }
    this.emit();
  };

  toggleMuted = (): boolean => {
    this.setMuted(!this.getMuted());
    return this.getMuted();
  };
}

export const soundEngine = new SoundEngine();
