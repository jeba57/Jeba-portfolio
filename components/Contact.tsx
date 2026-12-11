"use client";

import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { Copy, Mail, MapPin, Phone } from "lucide-react";
import { SITE } from "@/lib/data/site";
import { buildMailto } from "@/lib/contact/mailto";
import { normalize, validateContact, type ContactErrors } from "@/lib/contact/validate";
import { copyText } from "@/lib/utils";
import { useClock } from "@/hooks/useClock";
import { Reveal } from "./Reveal";

type TabKey = "email" | "phone" | "loc";
const TABS: { key: TabKey; label: string; sub: string; Icon: typeof Mail }[] = [
  { key: "email", label: "Email", sub: SITE.email, Icon: Mail },
  { key: "phone", label: "Phone", sub: SITE.phone, Icon: Phone },
  { key: "loc", label: "Location", sub: SITE.location, Icon: MapPin },
];

type Status = { kind: "idle" } | { kind: "loading" } | { kind: "ok" | "bad"; text: string };
const EMPTY = { name: "", email: "", subject: "", message: "", website: "" };

function useCopy(text: string) {
  const [msg, setMsg] = useState("");
  const timer = useRef<number>(0);
  const copy = async () => {
    const ok = await copyText(text);
    setMsg(ok ? "Copied ✓" : "Copying isn’t available in this browser. Please select and copy it manually.");
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMsg(""), 2500);
  };
  return { msg, copy };
}

function EmailPanel() {
  const uid = useId();
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const refs = { name: useRef<HTMLInputElement>(null), email: useRef<HTMLInputElement>(null), subject: useRef<HTMLInputElement>(null), message: useRef<HTMLTextAreaElement>(null) };
  const addr = useCopy(SITE.email);
  const [copiedMsg, setCopiedMsg] = useState("");

  const set = (k: keyof typeof EMPTY) => (e: { target: { value: string } }) => setV((p) => ({ ...p, [k]: e.target.value }));
  const draft = buildMailto(v);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status.kind === "loading") return;
    const clean = normalize(v);
    const errs = validateContact(clean);
    setErrors(errs);
    const first = (["name", "email", "subject", "message"] as const).find((k) => errs[k]);
    if (first) { refs[first].current?.focus(); setStatus({ kind: "idle" }); return; }

    setStatus({ kind: "loading" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...clean, website: v.website }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; ignored?: boolean; errors?: ContactErrors };
      if (res.ok && data.ok && !data.ignored) {
        setStatus({ kind: "ok", text: `Thanks, ${clean.name}. Your message was sent and I’ll reply to ${clean.email}.` });
        setV(EMPTY);
        setErrors({});
      } else if (res.status === 400 && data.errors) {
        setErrors(data.errors);
        setStatus({ kind: "bad", text: "Please fix the highlighted fields." });
      } else if (res.status === 503) {
        setStatus({ kind: "bad", text: "Sending from this website isn’t switched on yet, so nothing was sent. Please use “Open email draft” instead." });
      } else if (res.status === 429) {
        setStatus({ kind: "bad", text: "Too many messages from this connection. Please wait a little, or use “Open email draft”." });
      } else {
        setStatus({ kind: "bad", text: "The message could not be sent. Nothing was delivered. Please try again or use “Open email draft”." });
      }
    } catch {
      setStatus({ kind: "bad", text: "Network problem: the message was not sent. Please try again or use “Open email draft”." });
    }
  };

  const copyMessage = async () => {
    const clean = normalize(v);
    const errs = validateContact(clean);
    setErrors(errs);
    if (errs.message) { refs.message.current?.focus(); return; }
    const ok = await copyText(`To: ${SITE.email}\nSubject: ${clean.subject || "Hello"}\n\n${clean.message}\n\n— ${clean.name}\nReply to: ${clean.email}`);
    setCopiedMsg(ok ? `Message copied. Paste it into an email to ${SITE.email}.` : "Copying isn’t available in this browser.");
  };

  const field = (k: "name" | "email" | "subject") => ({
    id: `${uid}-${k}`,
    value: v[k],
    onChange: set(k),
    "aria-invalid": !!errors[k],
    "aria-describedby": `${uid}-${k}-e`,
    ref: refs[k],
  });
  const err = (k: keyof ContactErrors) => <span className="er" id={`${uid}-${k}-e`} role="alert">{errors[k] ?? ""}</span>;
  const busy = status.kind === "loading";

  return (
    <>
      <h3>Send me an email</h3>
      <p className="cs">Write your message below and it goes straight to my inbox. You can also open a ready-made draft in your own email app.</p>
      <div className="soc mlrow">
        <a href={buildMailto()} aria-label={`Email ${SITE.email}`}><Mail aria-hidden /><span>{SITE.email}</span></a>
        <button type="button" data-snd="tap" onClick={addr.copy}><Copy aria-hidden /><span>Copy email</span><em aria-live="polite">{addr.msg && addr.msg.length < 12 ? addr.msg : ""}</em></button>
      </div>
      {addr.msg.length >= 12 && <p className="st bad" role="status">{addr.msg}</p>}
      <form onSubmit={onSubmit} noValidate aria-busy={busy}>
        <label htmlFor={`${uid}-name`}>Your name</label>
        <input {...field("name")} autoComplete="name" maxLength={80} />{err("name")}
        <label htmlFor={`${uid}-email`}>Your email</label>
        <input {...field("email")} type="email" autoComplete="email" maxLength={254} />{err("email")}
        <label htmlFor={`${uid}-subject`}>Subject</label>
        <input {...field("subject")} maxLength={120} />{err("subject")}
        <label htmlFor={`${uid}-message`}>Message</label>
        <textarea id={`${uid}-message`} ref={refs.message} rows={4} maxLength={4000} value={v.message} onChange={set("message")} aria-invalid={!!errors.message} aria-describedby={`${uid}-message-e`} />{err("message")}
        <div className="hp-field" aria-hidden="true">
          <label>Website<input tabIndex={-1} autoComplete="off" name="website" value={v.website} onChange={set("website")} /></label>
        </div>
        <div className="acts">
          <button className="bt p" type="submit" disabled={busy} data-snd="tap">{busy ? "Sending…" : "Send message"}</button>
          <a className="bt" href={draft}>Open email draft</a>
          <button className="bt" type="button" data-snd="tap" onClick={copyMessage}>Copy message</button>
        </div>
        <p className={`st${status.kind === "ok" ? " ok" : status.kind === "bad" ? " bad" : ""}`} role="status" aria-live="polite">
          {busy ? "Sending your message…" : status.kind === "ok" || status.kind === "bad" ? status.text : copiedMsg}
        </p>
      </form>
    </>
  );
}

function PhonePanel() {
  const time = useClock(SITE.timeZone);
  const c = useCopy(SITE.phone);
  return (
    <>
      <h3>Call me</h3>
      <p className="cs">Local time in Kolkata right now: <b>{time}</b>.</p>
      <div className="big">{SITE.phone}</div>
      <div className="acts">
        <a className="bt p" href={`tel:${SITE.phoneHref}`}>Call now</a>
        <button className="bt" type="button" data-snd="tap" onClick={c.copy}>Copy number</button>
      </div>
      <p className="st" aria-live="polite">{c.msg}</p>
    </>
  );
}

function LocationPanel() {
  const time = useClock(SITE.timeZone);
  return (
    <>
      <h3>Based in {SITE.location}</h3>
      <p className="cs">Open to full-time roles and open to relocation.</p>
      <div className="big">{time} <small>IST</small></div>
    </>
  );
}

export function Contact() {
  const [tab, setTab] = useState<TabKey>("email");
  const list = useRef<HTMLDivElement>(null);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = TABS.findIndex((t) => t.key === tab);
    const next = TABS[(i + step + TABS.length) % TABS.length];
    setTab(next.key);
    list.current?.querySelector<HTMLButtonElement>(`#tab-${next.key}`)?.focus();
  };

  return (
    <section id="contact">
      <Reveal className="lab"><Mail size={14} style={{ color: "#b98a3e" }} aria-hidden />Contact</Reveal>
      <Reveal className="cd">
        <div className="cl2" role="tablist" aria-label="Contact options" aria-orientation="vertical" ref={list} onKeyDown={onKey}>
          {TABS.map(({ key, label, sub, Icon }) => (
            <button
              key={key}
              id={`tab-${key}`}
              type="button"
              role="tab"
              className="ctab"
              aria-selected={tab === key}
              aria-controls="contact-panel"
              tabIndex={tab === key ? 0 : -1}
              data-snd="toggle"
              onClick={() => setTab(key)}
            >
              <span className="cio"><Icon size={17} strokeWidth={1.8} aria-hidden /></span>
              <span className="ctx"><b>{label}</b><small>{sub}</small></span>
            </button>
          ))}
        </div>
        <div className="cp2 card fi" key={tab} id="contact-panel" role="tabpanel" tabIndex={0} aria-labelledby={`tab-${tab}`}>
          {tab === "email" ? <EmailPanel /> : tab === "phone" ? <PhonePanel /> : <LocationPanel />}
        </div>
      </Reveal>
    </section>
  );
}
