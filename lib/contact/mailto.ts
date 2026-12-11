import { SITE } from "@/lib/data/site";

export const DEFAULT_SUBJECT = "Hello Jeba, I'd like to get in touch";

interface Draft {
  name?: string;
  email?: string;
  subject?: string;
  message?: string;
}

/**
 * mailto: link addressed to Jeba with a professional subject and a polite pre-filled message.
 * Empty fields become [placeholders] so the visitor only fills in their details and presses Send.
 */
export function buildMailto(d: Draft = {}): string {
  const name = d.name?.trim() || "[Your name]";
  const email = d.email?.trim() || "[Your email]";
  const message = d.message?.trim() || "[Your message]";
  const subject = d.subject?.trim() || DEFAULT_SUBJECT;
  const body = [
    "Hi Jeba,",
    "",
    "I came across your portfolio and would like to get in touch.",
    "",
    message,
    "",
    "Thank you for your time. I look forward to hearing from you.",
    "",
    "Best regards,",
    name,
    `Reply to: ${email}`,
  ].join("\n");
  return `mailto:${SITE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
