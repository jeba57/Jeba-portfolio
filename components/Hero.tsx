"use client";

import { useState } from "react";
import { Mail, MapPin } from "lucide-react";
import { SITE } from "@/lib/data/site";
import { copyText } from "@/lib/utils";
import { useClock } from "@/hooks/useClock";
import { Avatar } from "./Avatar";
import { GitHubIcon, LeetCodeIcon, LinkedInIcon } from "./icons";
import { Reveal } from "./Reveal";
import { useSound } from "./Providers";

function CopyEmail() {
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  const { play } = useSound();
  const onClick = async () => {
    const ok = await copyText(SITE.email);
    setState(ok ? "ok" : "fail");
    if (ok) play("tap");
    window.setTimeout(() => setState("idle"), 1700);
  };
  return (
    <button type="button" data-snd="none" aria-label="Copy email address" onClick={onClick}>
      <Mail aria-hidden />
      <span>{SITE.email}</span>
      <em aria-live="polite">{state === "ok" ? "Copied ✓" : state === "fail" ? "Copy failed" : "Copy"}</em>
    </button>
  );
}

export function Hero() {
  const time = useClock(SITE.timeZone);
  return (
    <Reveal as="section" className="hv">
      <Avatar />
      <div>
        <h1>{SITE.name}</h1>
        <p className="rl">{SITE.role}</p>
        <div className="meta">
          <span><MapPin aria-hidden />{SITE.location}</span>
          <span><b>{time}</b> IST</span>
        </div>
        <p className="intro">{SITE.intro}</p>
        <div className="avail"><i />{SITE.availability}</div>
        <div className="soc">
          <CopyEmail />
          <a className="ico" href={SITE.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><LinkedInIcon /></a>
          <a className="ico" href={SITE.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub"><GitHubIcon /></a>
          <a className="ico" href={SITE.leetcode} target="_blank" rel="noopener noreferrer" aria-label="LeetCode"><LeetCodeIcon /></a>
        </div>
      </div>
    </Reveal>
  );
}
