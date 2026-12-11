"use client";

import { useEffect, useRef } from "react";

const SIGMA = 85;
const STRENGTH = 0.4;
const CUT = SIGMA * 3.4;
const HEADER_BAND = 72;

/**
 * Full-page grid that bends toward the cursor, only in the empty left/right areas.
 * Content, cards, text and the navbar band are never distorted. Disabled for reduced motion.
 */
export function GravityGrid() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c = cv.getContext("2d");
    if (!c) return;
    const root = document.documentElement;

    let W = 0, H = 0, D = 1, cell = 30;
    let mx = 0, my = 0, px = 0, py = 0, amp = 0, tg = 0;
    let started = false, raf = 0, zl = 0, zr = 0, idle = 0;
    let col = "rgba(150,125,90,.11)";

    const mask = (x: number, y: number) => {
      const d = x < zl ? zl - x : x > zr ? x - zr : 0;
      let a = Math.min(d / 36, 1);
      let b = Math.min(Math.max((y - HEADER_BAND) / 36, 0), 1);
      a = a * a * (3 - 2 * a);
      b = b * b * (3 - 2 * b);
      return a * b;
    };
    const pt = (x: number, y: number) => {
      const dx = mx - x, dy = my - y;
      const f = Math.exp(-(dx * dx + dy * dy) / (2 * SIGMA * SIGMA)) * STRENGTH * amp * mask(x, y);
      c.lineTo(x + dx * f, y + dy * f);
    };
    const draw = () => {
      c.setTransform(D, 0, 0, D, 0, 0);
      c.clearRect(0, 0, W, H);
      c.strokeStyle = col;
      c.lineWidth = 1;
      c.beginPath();
      const live = amp > 0.004;
      const oy = -(window.scrollY % cell) - 1;
      for (let x = -1; x <= W + cell; x += cell) {
        c.moveTo(x, 0);
        if (live && Math.abs(x - mx) < CUT) {
          let y = 0;
          while (y < H) {
            if (y >= my - CUT && y <= my + CUT) { y += 6; pt(x, y); }
            else { y = y < my - CUT ? Math.min(my - CUT, H) : H; c.lineTo(x, y); }
          }
        } else c.lineTo(x, H);
      }
      for (let y = oy; y <= H + cell; y += cell) {
        c.moveTo(0, y);
        if (live && Math.abs(y - my) < CUT) {
          let x = 0;
          while (x < W) {
            if (x >= mx - CUT && x <= mx + CUT) { x += 6; pt(x, y); }
            else { x = x < mx - CUT ? Math.min(mx - CUT, W) : W; c.lineTo(x, y); }
          }
        } else c.lineTo(W, y);
      }
      c.stroke();
    };
    const tick = () => {
      raf = 0;
      mx += (px - mx) * 0.2; my += (py - my) * 0.2; amp += (tg - amp) * 0.09;
      draw();
      if (tg > 0 || amp > 0.004 || Math.abs(px - mx) > 0.5 || Math.abs(py - my) > 0.5) raf = requestAnimationFrame(tick);
      else { amp = 0; draw(); }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const readColour = () => {
      col = getComputedStyle(root).getPropertyValue("--grid").trim() || col;
      draw();
      kick();
    };
    const size = () => {
      D = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      cell = W < 561 ? 26 : 30;
      const r = document.getElementById("main")?.getBoundingClientRect();
      zl = r ? r.left : 0; zr = r ? r.right : W;
      readColour();
    };
    const onMove = (e: PointerEvent) => {
      px = e.clientX; py = e.clientY;
      if (!started) { mx = px; my = py; started = true; }
      tg = (px > zl && px < zr) || py < HEADER_BAND ? 0 : 1;
      window.clearTimeout(idle);
      idle = window.setTimeout(() => { tg = 0; kick(); }, 2400);
      kick();
    };
    const onLeave = () => { tg = 0; kick(); };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", size);
    window.addEventListener("themechange", readColour);
    document.addEventListener("mouseleave", onLeave);
    size();
    root.classList.add("gx");

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", size);
      window.removeEventListener("themechange", readColour);
      document.removeEventListener("mouseleave", onLeave);
      root.classList.remove("gx");
    };
  }, []);

  return <canvas id="gx" ref={canvas} aria-hidden="true" />;
}
