"use client";

import { useState } from "react";
import { LayoutGrid } from "lucide-react";
import { PROJECTS, type Project } from "@/lib/data/site";
import { Reveal } from "./Reveal";

function ProjectCard({ p, delay }: { p: Project; delay: number }) {
  const [open, setOpen] = useState(false);
  return (
    <Reveal as="article" className={`pj card${open ? " open" : ""}`} delay={delay}>
      <a className="shot" href={p.demo} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name} live demo`}>
        <div className="bar"><i /><i /><i /><span>{p.host}</span></div>
        <div className="scr" style={{ background: p.gradient, color: p.fg }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={p.shot} alt={`${p.name} home page`} width={900} height={400} loading="lazy" decoding="async" />
        </div>
      </a>
      <div>
        <h3>{p.name}<small>{p.sub}</small></h3>
        <div className="tags">{p.tags.map((t) => <span key={t}>{t}</span>)}</div>
        <div className="acts">
          <a className="bt" href={p.repo} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a className="bt p" href={p.demo} target="_blank" rel="noopener noreferrer">Live Demo ↗</a>
          <button type="button" className="bt det" data-snd="toggle" aria-expanded={open} aria-controls={`pd-${p.key}`} onClick={() => setOpen((o) => !o)}>
            {open ? "Hide details" : "Details"}
          </button>
        </div>
      </div>
      <div className="pd" id={`pd-${p.key}`}><p>{p.desc}</p></div>
    </Reveal>
  );
}

export function Projects() {
  return (
    <section id="builds">
      <Reveal className="lab"><LayoutGrid size={14} style={{ color: "#c0553a" }} aria-hidden />Projects</Reveal>
      {PROJECTS.map((p, i) => <ProjectCard key={p.key} p={p} delay={i * 0.08} />)}
    </section>
  );
}
