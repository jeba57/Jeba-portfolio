"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CONTRIBUTIONS_SNAPSHOT, type YearData } from "@/lib/data/contributions-snapshot";
import { SITE } from "@/lib/data/site";
import { GitHubIcon } from "./icons";
import { Reveal } from "./Reveal";

const API = `https://github-contributions-api.jogruber.de/v4/${SITE.githubUser}?y=all`;

function Heatmap({ data }: { data: YearData }) {
  const { cells, cols, months } = useMemo(() => {
    const start = new Date(`${data.start}T00:00:00Z`);
    const offset = start.getUTCDay();
    const cols = Math.ceil((offset + data.levels.length) / 7);
    const cells = Array.from({ length: cols * 7 }, (_, k) => {
      const j = k - offset;
      return j < 0 || j >= data.levels.length ? null : data.levels[j];
    });
    const months = Array.from({ length: 12 }, (_, month) => {
      const first = new Date(Date.UTC(start.getUTCFullYear(), month, 1));
      const day = Math.floor((first.getTime() - start.getTime()) / 86400000);
      return { label: first.toLocaleString("en", { month: "short", timeZone: "UTC" }), col: Math.floor((offset + day) / 7) + 1 };
    });
    return { cells, cols, months };
  }, [data]);
  return (
    <div className="hm-wrap">
      <div className="hm-months" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} aria-hidden="true">
        {months.map((month) => (
          <span key={month.label} style={{ gridColumnStart: month.col }}>{month.label}</span>
        ))}
      </div>
      <div className="hm" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }} aria-label={`GitHub contributions calendar for ${data.start.slice(0, 4)}`}>
        {cells.map((lv, k) => (
          <i key={k} className={lv === null ? "e" : `l${lv}`} style={lv === null ? undefined : { animationDelay: `${Math.floor(k / 7) * 12}ms` }} />
        ))}
      </div>
    </div>
  );
}

export function Contributions() {
  const [data, setData] = useState<Record<string, YearData>>(CONTRIBUTIONS_SNAPSHOT);
  const years = Object.keys(data).sort().reverse();
  const [year, setYear] = useState(years[0]);
  const scroller = useRef<HTMLDivElement>(null);

  /* Live data: replaces the saved snapshot when the public API answers; otherwise the snapshot stays. */
  useEffect(() => {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 6000);
    (async () => {
      try {
        const res = await fetch(API, { signal: ctrl.signal });
        if (!res.ok) return;
        const json = (await res.json()) as { total: Record<string, number>; contributions: { date: string; level: number }[] };
        const byDate = new Map(json.contributions.map((d) => [d.date, d.level]));
        const thisYear = String(new Date().getFullYear());
        const next: Record<string, YearData> = {};
        for (const [y, total] of Object.entries(json.total)) {
          if (!total && y !== thisYear) continue;
          let levels = "";
          const d = new Date(Date.UTC(+y, 0, 1));
          while (d.getUTCFullYear() === +y) {
            levels += byDate.get(d.toISOString().slice(0, 10)) ?? 0;
            d.setUTCDate(d.getUTCDate() + 1);
          }
          next[y] = { total, start: `${y}-01-01`, levels };
        }
        if (Object.keys(next).length) {
          setData(next);
          setYear((cur) => (next[cur] ? cur : Object.keys(next).sort().pop() as string));
        }
      } catch {
        /* offline / blocked: keep the snapshot */
      } finally {
        window.clearTimeout(timer);
      }
    })();
    return () => { ctrl.abort(); window.clearTimeout(timer); };
  }, []);

  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
  }, [year, data]);

  const current = data[year] ?? data[years[0]];
  return (
    <>
      <Reveal className="lab"><GitHubIcon width={14} height={14} />Contributions</Reveal>
      <Reveal className="card gh">
        <div className="gh-h">
          <span><b>{current.total}</b> <span>contributions in {year}</span></span>
          <div className="yrs">
            {Object.keys(data).sort().reverse().map((y) => (
              <button key={y} type="button" className={y === year ? "on" : undefined} onClick={() => setYear(y)}>{y}</button>
            ))}
          </div>
        </div>
        <div className="hmw" ref={scroller}>
          <Heatmap key={year} data={current} />
        </div>
      </Reveal>
      <Reveal className="gl">
        <a href={SITE.github} target="_blank" rel="noopener noreferrer">GitHub · {SITE.githubUser}</a>
        &nbsp;&nbsp;·&nbsp;&nbsp;
        <a href={SITE.leetcode} target="_blank" rel="noopener noreferrer">LeetCode · {SITE.leetcodeUser}</a>
      </Reveal>
    </>
  );
}
