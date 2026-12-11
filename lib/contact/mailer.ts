import nodemailer from "nodemailer";
import { SITE } from "@/lib/data/site";
import type { ContactInput } from "./validate";

export interface MailConfig {
  user: string;
  pass: string;
  to: string;
}

/** Reads credentials from environment variables. Returns null when they are not configured. */
export function getMailConfig(env: NodeJS.ProcessEnv = process.env): MailConfig | null {
  const user = env.GMAIL_USER?.trim();
  const pass = env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (!user || !pass) return null;
  return { user, pass, to: env.CONTACT_TO?.trim() || SITE.email };
}

export function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function buildMessage(cfg: MailConfig, input: ContactInput) {
  const text = `New message from your portfolio\n\nName: ${input.name}\nEmail: ${input.email}\nSubject: ${input.subject}\n\n${input.message}\n`;
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#222">
<p style="margin:0 0 12px"><strong>New message from your portfolio</strong></p>
<p style="margin:0">Name: ${escapeHtml(input.name)}<br>Email: <a href="mailto:${escapeHtml(input.email)}">${escapeHtml(input.email)}</a><br>Subject: ${escapeHtml(input.subject)}</p>
<hr style="border:none;border-top:1px solid #ddd;margin:14px 0">
<p style="white-space:pre-wrap;margin:0">${escapeHtml(input.message)}</p></div>`;
  return {
    from: `"Portfolio contact form" <${cfg.user}>`,
    to: cfg.to,
    replyTo: `"${input.name.replace(/["\\]/g, "")}" <${input.email}>`,
    subject: `[Portfolio] ${input.subject}`,
    text,
    html,
  };
}

export type Sender = (message: ReturnType<typeof buildMessage>) => Promise<unknown>;

/** Real delivery through Gmail SMTP. Resolves only after the server accepted the message. */
export function createGmailSender(cfg: MailConfig): Sender {
  const transport = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: { user: cfg.user, pass: cfg.pass },
  });
  return (message) => transport.sendMail(message);
}
