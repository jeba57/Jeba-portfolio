export const THEME_KEY = "hp-theme";
export type Theme = "light" | "dark";

/** Inline script (runs before paint) that applies the saved / system theme. Avoids a flash and hydration errors. */
export const THEME_INIT_SCRIPT = `try{var k="${THEME_KEY}",s=localStorage.getItem(k)||localStorage.getItem("th");document.documentElement.setAttribute("data-theme",s==="dark"||s==="light"?s:(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"))}catch(e){document.documentElement.setAttribute("data-theme","light")}`;

export const THEME_TRANSITION_MS = 650;
export const THEME_TRANSITION_EASING = "cubic-bezier(.16,1,.3,1)";

export function readTheme(): Theme {
  if (typeof document === "undefined") return "light";
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

export function writeTheme(theme: Theme): void {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    window.localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new CustomEvent("themechange", { detail: theme }));
}

interface Origin {
  element?: Element | null;
  pointer?: { x: number; y: number } | null;
}

/** Centre of the clicked icon (getBoundingClientRect) with the pointer position as fallback. */
export function originPoint({ element, pointer }: Origin): { x: number; y: number } {
  if (element) {
    const r = element.getBoundingClientRect();
    if (r.width > 0 || r.height > 0) return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }
  if (pointer && (pointer.x !== 0 || pointer.y !== 0)) return pointer;
  return { x: window.innerWidth - 40, y: 36 };
}

/**
 * Circular reveal that starts at the clicked navbar icon and grows to the farthest corner.
 * `apply` must switch the theme synchronously (DOM attribute + React state).
 * Falls back to an instant switch when View Transitions are unsupported or motion is reduced.
 */
export async function runThemeTransition(origin: Origin, apply: () => void): Promise<void> {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vt = (document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } }).startViewTransition;
  if (reduced || typeof vt !== "function") {
    apply();
    return;
  }
  const { x, y } = originPoint(origin);
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const transition = vt.call(document, apply);
  try {
    await transition.ready;
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      {
        duration: THEME_TRANSITION_MS,
        easing: THEME_TRANSITION_EASING,
        pseudoElement: "::view-transition-new(root)",
      },
    );
  } catch {
    /* the transition was skipped; the theme is already applied */
  }
}
