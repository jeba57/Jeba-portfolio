"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { FileDown, Mail, Moon, Sun, Volume2, VolumeX, Instagram } from "lucide-react";
import { SITE } from "@/lib/data/site";
import { GitHubIcon, LinkedInIcon } from "./icons";
import { buildMailto } from "@/lib/contact/mailto";
import { useSound, useTheme } from "./Providers";

interface PopoverProps {
  label: string;
  icon: ReactNode;
  align?: "left" | "right";
  popClass?: string;
  children: ReactNode;
}

/** Icon button + popover. Opens on hover/focus (CSS) and on tap/click (state, for touch). */
function Popover({ label, icon, align = "left", popClass = "", children }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { play } = useSound();

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) { setOpen(false); play("close"); }
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); play("close"); } };
    document.addEventListener("pointerdown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, play]);

  return (
    <div ref={ref} className={`pw${align === "right" ? " r" : ""}${open ? " open" : ""}`}>
      <button
        type="button"
        className="ib"
        aria-label={label}
        aria-haspopup="true"
        aria-expanded={open}
        data-snd="none"
        onClick={() => { setOpen((o) => { play(o ? "close" : "open"); return !o; }); }}
      >
        {icon}
      </button>
      <div className={`pop ${popClass}`.trim()}>{children}</div>
    </div>
  );
}

export function Header() {
  const { toggle } = useTheme();
  const { muted, toggleMuted } = useSound();

  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const update = () => header.classList.toggle("stk", window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header id="top">
      <div className="w nv">
        <div className="nl">
          <a className="me" href="#top">Me</a>
          <Popover label="Resume" icon={<FileDown size={17} strokeWidth={1.8} aria-hidden />}>
            <a className="pb" href={SITE.resume} download={SITE.resumeFile}>
              Download resume <span>PDF</span>
            </a>
          </Popover>
        </div>
        <div className="nr">
          <button type="button" className="ib" aria-label="Toggle light or dark mode" data-snd="toggle" onClick={toggle}>
            <Moon className="th-moon" size={17} strokeWidth={1.8} aria-hidden />
            <Sun className="th-sun" size={17} strokeWidth={1.8} aria-hidden />
          </button>
          <Popover label="Contact" icon={<Mail size={17} strokeWidth={1.8} aria-hidden />} align="right" popClass="cp">
            <div className="social-dash" aria-label="Social profiles">
              <a className="ci" href={buildMailto()} aria-label="Email Jeba">
                <Mail size={20} strokeWidth={1.8} aria-hidden />
                <span>Email</span>
              </a>
              <a className="ci" href={SITE.github} target="_blank" rel="noreferrer" aria-label="GitHub">
                <GitHubIcon />
                <span>GitHub</span>
              </a>
              <a className="ci" href={SITE.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn">
                <LinkedInIcon />
                <span>LinkedIn</span>
              </a>
              <a className="ci" href="https://www.instagram.com/jeba_57/" target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram size={20} strokeWidth={1.8} aria-hidden />
                <span>Instagram</span>
              </a>
            </div>
          </Popover>
          <button
            type="button"
            className="ib"
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            aria-pressed={!muted}
            data-snd="none"
            onClick={toggleMuted}
          >
            {muted ? <VolumeX size={17} strokeWidth={1.8} aria-hidden /> : <Volume2 size={17} strokeWidth={1.8} aria-hidden />}
          </button>
        </div>
      </div>
    </header>
  );
}
