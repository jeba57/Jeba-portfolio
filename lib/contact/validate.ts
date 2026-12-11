export interface ContactInput {
  name: string;
  email: string;
  subject: string;
  message: string;
}
export type ContactErrors = Partial<Record<keyof ContactInput, string>>;

export const LIMITS = { name: 80, email: 254, subject: 120, message: 4000, messageMin: 10 } as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Strip CR/LF so a header value can never be split (email header injection). */
export function singleLine(value: string): string {
  return value.replace(/[\r\n\u2028\u2029]+/g, " ").trim();
}

export function normalize(raw: Partial<Record<keyof ContactInput, unknown>>): ContactInput {
  const s = (v: unknown) => (typeof v === "string" ? v : "");
  return {
    name: singleLine(s(raw.name)),
    email: singleLine(s(raw.email)),
    subject: singleLine(s(raw.subject)),
    message: s(raw.message).replace(/\r\n/g, "\n").trim(),
  };
}

export function validateContact(input: ContactInput): ContactErrors {
  const e: ContactErrors = {};
  if (input.name.length < 2) e.name = "Please enter your name.";
  else if (input.name.length > LIMITS.name) e.name = `Name must be ${LIMITS.name} characters or fewer.`;
  if (!EMAIL_RE.test(input.email) || input.email.length > LIMITS.email) e.email = "Please enter a valid email address.";
  if (input.subject.length < 3) e.subject = "Please add a short subject.";
  else if (input.subject.length > LIMITS.subject) e.subject = `Subject must be ${LIMITS.subject} characters or fewer.`;
  if (input.message.length < LIMITS.messageMin) e.message = `Please write a message of at least ${LIMITS.messageMin} characters.`;
  else if (input.message.length > LIMITS.message) e.message = `Message must be ${LIMITS.message} characters or fewer.`;
  return e;
}
