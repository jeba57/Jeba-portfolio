/**
 * Exact sound recipes transcribed from hookpost/design/landing.html.
 * Recipe signature: (ctx, out, t) => void.
 */
export type SoundName = "tick" | "tap" | "toggle" | "open" | "close";
export type Recipe = (ctx: AudioContext, out: AudioNode, t: number) => void;

/** Compressor settings copied from HookPost design/landing.html. */
export const COMPRESSOR = { threshold: -18, ratio: 4 } as const;

/** Exact synthesized cues from HookPost design/landing.html. */
function osc(type: OscillatorType, f0: number, f1: number, duration: number, gain: number, at = 0): Recipe {
  return (ctx, out, t) => {
    const start = t + at;
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(f0, start);
    oscillator.frequency.exponentialRampToValueAtTime(f1, start + duration);
    envelope.gain.setValueAtTime(0.0001, start);
    envelope.gain.exponentialRampToValueAtTime(gain, start + 0.004);
    envelope.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(out);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  };
}

function filteredNoise(duration: number, gain: number): Recipe {
  return (ctx, out, t) => {
    const length = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) samples[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
    const source = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const envelope = ctx.createGain();
    filter.type = "highpass";
    filter.frequency.value = 2400;
    envelope.gain.value = gain;
    source.buffer = buffer;
    source.connect(filter);
    filter.connect(envelope);
    envelope.connect(out);
    source.start(t);
  };
}

const tick: Recipe = osc("sine", 2200, 1900, 0.03, 0.018);
const tap: Recipe = (ctx, out, t) => {
  filteredNoise(0.012, 0.06)(ctx, out, t);
  osc("triangle", 920, 620, 0.05, 0.03)(ctx, out, t);
};
const toggle: Recipe = (ctx, out, t) => {
  osc("sine", 660, 660, 0.06, 0.03)(ctx, out, t);
  osc("sine", 990, 990, 0.08, 0.03, 0.06)(ctx, out, t);
};

export const HOOKPOST_RECIPES: Record<SoundName, Recipe> = {
  tick,
  tap,
  toggle,
  open: osc("sine", 420, 720, 0.09, 0.025),
  close: osc("sine", 720, 420, 0.09, 0.022),
};

/** Helper for recipes that need filtered noise (a short mono white-noise buffer). */
export function noiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

export function resolveRecipe(name: SoundName): Recipe {
  return HOOKPOST_RECIPES[name];
}

export function usingHookpostRecipes(): boolean {
  return true;
}
