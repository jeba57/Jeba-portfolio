"use client";

import { useState, Fragment } from "react";
import { Briefcase, ChevronDown } from "lucide-react";
import { EXPERIENCE as E } from "@/lib/data/site";
import { Reveal } from "./Reveal";

/** "**bold**" markers in the data become <b>. */
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}

export function Experience() {
  const [open, setOpen] = useState(true);
  return (
    <section id="experience">
      <Reveal className="lab"><Briefcase size={14} style={{ color: "#3b8a8a" }} aria-hidden />Experience</Reveal>
      <Reveal className={`card${open ? " open" : ""}`}>
        <button type="button" className="xh" aria-expanded={open} aria-controls="exp-body" data-snd="toggle" onClick={() => setOpen((o) => !o)}>
          <span className="t" style={{ background: "#1a1814" }}>{E.badge}</span>
          <h3>{E.company}</h3>
          <span className="d">{E.period}<br /><em>{E.title}</em></span>
          <ChevronDown className="ch" size={16} strokeWidth={2} aria-hidden />
        </button>
        <div className="bd" id="exp-body">
          <div>
            <div className="in">
              <div className="role">{E.mode}</div>
              <div className="tags">{E.tags.map((t) => <span key={t}>{t}</span>)}</div>
              <ul>{E.bullets.map((b) => <li key={b}><Rich text={b} /></li>)}</ul>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
