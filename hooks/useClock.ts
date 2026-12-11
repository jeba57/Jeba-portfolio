"use client";

import { useEffect, useState } from "react";

/** Time in a given time zone. Empty string until mounted, so server and client markup match (no hydration error). */
export function useClock(timeZone: string, everyMs = 20000): string {
  const [text, setText] = useState("");
  useEffect(() => {
    const tick = () => {
      try {
        setText(new Date().toLocaleTimeString("en-IN", { timeZone, hour: "numeric", minute: "2-digit", hour12: true }));
      } catch {
        setText("");
      }
    };
    tick();
    const id = window.setInterval(tick, everyMs);
    return () => window.clearInterval(id);
  }, [timeZone, everyMs]);
  return text;
}
