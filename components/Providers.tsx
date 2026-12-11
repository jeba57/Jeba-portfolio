"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { soundEngine, type SoundName } from "@/lib/sound/engine";
import { readTheme, runThemeTransition, writeTheme, type Theme } from "@/lib/theme/transition";

/* ------------------------------ theme ------------------------------ */
interface ThemeCtx {
  theme: Theme;
  toggle: (e: MouseEvent<HTMLElement>) => void;
}
const ThemeContext = createContext<ThemeCtx | null>(null);

export function useTheme(): ThemeCtx {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <Providers>");
  return ctx;
}

/* ------------------------------ sound ------------------------------ */
interface SoundCtx {
  muted: boolean;
  play: (name: SoundName) => void;
  hover: () => void;
  toggleMuted: () => void;
}
const SoundContext = createContext<SoundCtx | null>(null);

export function useSound(): SoundCtx {
  const ctx = useContext(SoundContext);
  if (!ctx) throw new Error("useSound must be used inside <Providers>");
  return ctx;
}

const HOVER_TARGETS = "header a, header button, .bt, .soc a, .soc button, .cat, .tg, .ctab";

export function Providers({ children }: { children: ReactNode }) {
  /* theme: the inline script already applied the right attribute before paint */
  const [theme, setTheme] = useState<Theme>("light");
  useEffect(() => setTheme(readTheme()), []);

  const toggle = useCallback((e: MouseEvent<HTMLElement>) => {
    const next: Theme = readTheme() === "dark" ? "light" : "dark";
    void runThemeTransition({ element: e.currentTarget, pointer: { x: e.clientX, y: e.clientY } }, () => {
      writeTheme(next);
      flushSync(() => setTheme(next));
    });
  }, []);

  /* sound: one engine, one set of delegated listeners, cleaned up on unmount */
  const muted = useSyncExternalStore(soundEngine.subscribe, soundEngine.getMuted, soundEngine.getServerMuted);

  useEffect(() => {
    const detach = soundEngine.attach();

    const onClick = (e: Event) => {
      const t = e.target;
      if (!(t instanceof Element)) return;
      const tagged = t.closest<HTMLElement>("[data-snd]");
      if (tagged?.dataset.snd === "none") return;
      const name = (tagged?.dataset.snd as SoundName | undefined) ?? (t.closest("header, h1, h2, h3, .lab") ? "tick" : "tap");
      soundEngine.play(name);
    };
    const onOver = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const t = e.target;
      if (!(t instanceof Element)) return;
      const hit = t.closest(HOVER_TARGETS);
      if (!hit) return;
      const from = e.relatedTarget;
      if (from instanceof Node && hit.contains(from)) return;
      soundEngine.hover();
    };

    document.addEventListener("click", onClick);
    document.addEventListener("pointerover", onOver, { passive: true });
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("pointerover", onOver);
      detach();
    };
  }, []);

  const toggleMuted = useCallback(() => {
    const nowMuted = soundEngine.toggleMuted();
    if (!nowMuted) soundEngine.play("toggle");
  }, []);

  const themeValue = useMemo(() => ({ theme, toggle }), [theme, toggle]);
  const soundValue = useMemo(
    () => ({ muted, play: soundEngine.play, hover: soundEngine.hover, toggleMuted }),
    [muted, toggleMuted],
  );

  return (
    <ThemeContext.Provider value={themeValue}>
      <SoundContext.Provider value={soundValue}>{children}</SoundContext.Provider>
    </ThemeContext.Provider>
  );
}
