"use client";

import { useEffect, useRef } from "react";
import { AVATAR_KEYS } from "@/lib/data/site";

/** Cursor directions in 45° steps starting at "right", clockwise (screen coordinates). */
const DIR = ["r", "br", "d", "bl", "l", "tl", "u", "tr"] as const;
/** Poses that have no dedicated image fall back to the nearest one. */
const ALIAS: Record<string, string> = { d: "c", b2: "b1" };

/** Avatar that turns toward the cursor, drifts slightly and blinks naturally. */
export function Avatar() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const imgs = new Map<string, HTMLImageElement>();
    el.querySelectorAll<HTMLImageElement>("img[data-k]").forEach((i) => imgs.set(i.dataset.k as string, i));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let cur = "c";
    let holding = false;
    let sector = -1;
    let tx = 0, ty = 0, tr = 0, gx = 0, gy = 0, gr = 0;
    let raf = 0;
    const timers: number[] = [];
    let idleT = 0, scrollT = 0, blinkT = 0;

    const show = (k: string) => {
      const key = ALIAS[k] ?? k;
      imgs.forEach((im, n) => im.classList.toggle("on", n === key));
    };
    const pose = (k: string) => {
      cur = k;
      if (!holding) show(k);
    };
    const blink = () => {
      if (holding || cur === "l" || cur === "r") return;
      holding = true;
      show(/^(d|bl|br)$/.test(cur) ? "b2" : "b1");
      timers.push(window.setTimeout(() => { holding = false; show(cur); }, 130));
    };
    const doubleBlink = () => {
      blink();
      if (Math.random() < 0.2) timers.push(window.setTimeout(blink, 320));
    };
    const reset = () => { sector = -1; gx = gy = gr = 0; pose("c"); };

    const look = (x: number, y: number) => {
      const b = el.getBoundingClientRect();
      const dx = x - (b.left + b.width / 2);
      const dy = y - (b.top + b.height * 0.4);
      const d = Math.hypot(dx, dy);
      window.clearTimeout(idleT);
      idleT = window.setTimeout(reset, 4000);
      if (d < b.width * 0.2) { reset(); return; }
      const s = Math.atan2(dy, dx) / (Math.PI / 4);
      if (sector < 0 || Math.abs((((s - sector + 4) % 8) + 8) % 8 - 4) > 0.7) sector = (Math.round(s) + 8) % 8;
      if (!reduced) {
        const k = Math.min(d / 300, 1);
        gx = (dx / d) * k * 6;
        gy = (dy / d) * k * 4;
        gr = Math.max(-3, Math.min(3, (dx / b.width) * 2.4));
      }
      pose(DIR[sector]);
    };

    const frame = () => {
      tx += (gx - tx) * 0.12; ty += (gy - ty) * 0.12; tr += (gr - tr) * 0.12;
      el.style.setProperty("--tx", `${tx.toFixed(2)}px`);
      el.style.setProperty("--ty", `${ty.toFixed(2)}px`);
      el.style.setProperty("--rot", `${tr.toFixed(2)}deg`);
      raf = requestAnimationFrame(frame);
    };
    const scheduleBlink = () => {
      blinkT = window.setTimeout(() => { doubleBlink(); scheduleBlink(); }, 2600 + Math.random() * 3200);
    };

    const onMove = (e: PointerEvent) => look(e.clientX, e.clientY);
    const onScroll = () => { window.clearTimeout(scrollT); scrollT = window.setTimeout(doubleBlink, 2000); };

    show("c");
    raf = requestAnimationFrame(frame);
    scheduleBlink();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseleave", reset);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(idleT); window.clearTimeout(scrollT); window.clearTimeout(blinkT);
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseleave", reset);
    };
  }, []);

  return (
    <div ref={root} className="pic" role="img" aria-label="Illustrated portrait of Jeba that looks toward your cursor">
      {AVATAR_KEYS.map((k) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={k} data-k={k} className={k === "c" ? "on" : undefined} src={`/assets/avatar/${k}.webp`} alt="" width={520} height={520} draggable={false} decoding="async" fetchPriority={k === "c" ? "high" : "low"} />
      ))}
    </div>
  );
}
