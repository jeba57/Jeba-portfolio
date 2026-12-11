"use client";

import { useState } from "react";
import { Code, Database, Monitor, Server, Settings, Wrench, type LucideIcon } from "lucide-react";
import { SKILL_DISPLAY_ORDER, SKILL_GROUPS } from "@/lib/data/site";
import { Reveal } from "./Reveal";
import { TechIcon } from "./TechIcon";

const GROUP_ICON: Record<string, LucideIcon> = {
  Frontend: Monitor,
  Backend: Server,
  "Programming Languages": Code,
  Database,
  "Tools & Technologies": Wrench,
};

type Picked = { g: number; i: number } | null;

export function Skills() {
  const [focus, setFocus] = useState(-1); // highlighted category (-1 = none)
  const [picked, setPicked] = useState<Picked>(null);
  const [hover, setHover] = useState<Picked>(null);

  const pick = (g: number, i: number) => { setFocus(-1); setPicked({ g, i }); };
  const focusGroup = (g: number) => { setPicked(null); setFocus((f) => (f === g ? -1 : g)); };

  const detail = (() => {
    if (picked) {
      const grp = SKILL_GROUPS[picked.g];
      const s = grp.skills[picked.i];
      return { title: s.name, text: grp.name + (s.usedIn ? ` · Used in: ${s.usedIn}` : "") };
    }
    if (focus >= 0) {
      const grp = SKILL_GROUPS[focus];
      return { title: grp.name, text: grp.skills.map((s) => s.name).join(", ") };
    }
    return { title: "Pick a skill", text: "Select any orbit icon to explore the technologies and where I have used them." };
  })();

  return (
    <section id="skills">
      <Reveal className="lab"><Settings size={14} style={{ color: "#3b8a5a" }} aria-hidden />Skills</Reveal>
      <Reveal className="sk2">
        <div className="skl">
          <h2>The stack I build with</h2>
          <p className="cs">Grouped the way I use them. Pick a category to light up its orbit, or tap any skill to see where I’ve used it.</p>
          <div className="cats" role="group" aria-label="Skill categories">
            {SKILL_DISPLAY_ORDER.map((gi) => {
              const g = SKILL_GROUPS[gi];
              const Icon = GROUP_ICON[g.name];
              return (
                <div className="cg" key={g.name} style={{ ["--c" as string]: g.color }}>
                  <button type="button" className="cat" aria-pressed={focus === gi} data-snd="toggle" onClick={() => focusGroup(gi)}>
                    <span className="cio"><Icon size={15} strokeWidth={1.8} aria-hidden /></span>
                    <span className="cn">{g.name}</span>
                    <em>{g.skills.length}</em>
                  </button>
                  <div className="tgs">
                    {g.skills.map((s, i) => (
                      <button
                        key={s.name}
                        type="button"
                        className="tg"
                        onClick={() => pick(gi, i)}
                        onMouseEnter={() => setHover({ g: gi, i })}
                        onMouseLeave={() => setHover(null)}
                      >
                        <span className="tgi"><TechIcon name={s.name} /></span>
                        <span className="tgn">{s.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="skr">
          <div className={`atom${picked ? " ps" : ""}`}>
            {SKILL_GROUPS.map((g, gi) => (
              <div
                key={g.name}
                className={`skill-orbit${focus === gi ? " hl" : ""}`}
                style={{
                  ["--d" as string]: `${g.ring}%`,
                  ["--t" as string]: `${g.seconds}s`,
                  ["--dir" as string]: gi % 2 ? "reverse" : "normal",
                  ["--rdir" as string]: gi % 2 ? "normal" : "reverse",
                }}
              >
                {g.skills.map((s, i) => {
                  const a = ((360 / g.skills.length) * i + gi * 23) * (Math.PI / 180);
                  const sel = picked?.g === gi && picked.i === i;
                  const hov = hover?.g === gi && hover.i === i;
                  const dim = focus >= 0 && focus !== gi;
                  return (
                    <button
                      key={s.name}
                      type="button"
                      className={`sn${sel ? " sel" : ""}${hov ? " hov" : ""}${dim ? " dim" : ""}`}
                      aria-label={`${s.name}, ${g.name}`}
                      data-snd="tap"
                      style={{ left: `${(50 + 50 * Math.cos(a)).toFixed(3)}%`, top: `${(50 + 50 * Math.sin(a)).toFixed(3)}%`, ["--c" as string]: g.color }}
                      onClick={() => pick(gi, i)}
                    >
                      <i data-n={s.name}><TechIcon name={s.name} /></i>
                    </button>
                  );
                })}
              </div>
            ))}
            <div className="nuc">{/* eslint-disable-next-line @next/next/no-img-element */}<img src="/assets/avatar/c.webp" alt="Jeba" width={260} height={260} loading="lazy" /></div>
          </div>
          <div className="adet" aria-live="polite"><b>{detail.title}</b><span>{detail.text}</span></div>
        </div>
      </Reveal>
    </section>
  );
}
