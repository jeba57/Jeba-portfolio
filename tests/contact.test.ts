import { beforeEach, describe, expect, it, vi } from "vitest";

const sendMail = vi.fn();
vi.mock("nodemailer", () => ({ default: { createTransport: vi.fn(() => ({ sendMail })) } }));

import { buildMailto } from "@/lib/contact/mailto";
import { rateLimit, resetRateLimit } from "@/lib/contact/rate-limit";
import { normalize, validateContact } from "@/lib/contact/validate";
import { buildMessage, escapeHtml, getMailConfig } from "@/lib/contact/mailer";

const good = { name: "Asha Rao", email: "asha@example.com", subject: "Internship opportunity", message: "Hello Jeba, we would like to talk about a role." };

describe("validation", () => {
  it("accepts a good message", () => expect(validateContact(normalize(good))).toEqual({}));
  it("rejects bad fields", () => {
    const e = validateContact(normalize({ name: "A", email: "nope", subject: "x", message: "short" }));
    expect(Object.keys(e).sort()).toEqual(["email", "message", "name", "subject"]);
  });
  it("strips line breaks from header-like fields (header injection)", () => {
    const n = normalize({ ...good, subject: "Hi\r\nBcc: evil@x.com", name: "A\nB" });
    expect(n.subject).not.toMatch(/[\r\n]/);
    expect(n.name).not.toMatch(/[\r\n]/);
  });
});

describe("mailto", () => {
  it("is addressed to Jeba with placeholders when empty", () => {
    const u = buildMailto();
    expect(u.startsWith("mailto:jebakhatun57@gmail.com?subject=")).toBe(true);
    const body = decodeURIComponent(u.split("&body=")[1]);
    expect(body).toContain("[Your name]");
    expect(body).toContain("[Your email]");
    expect(body).toContain("[Your message]");
  });
  it("fills in real values", () => {
    const body = decodeURIComponent(buildMailto(good).split("&body=")[1]);
    expect(body).toContain("Asha Rao");
    expect(body).toContain("asha@example.com");
  });
});

describe("rate limit", () => {
  beforeEach(resetRateLimit);
  it("blocks after the limit and recovers after the window", () => {
    for (let i = 0; i < 5; i++) expect(rateLimit("ip", 5, 1000, 0).ok).toBe(true);
    expect(rateLimit("ip", 5, 1000, 10).ok).toBe(false);
    expect(rateLimit("ip", 5, 1000, 2000).ok).toBe(true);
  });
});

describe("mail building", () => {
  it("escapes html and sets reply-to", () => {
    const cfg = { user: "me@gmail.com", pass: "x", to: "jebakhatun57@gmail.com" };
    const m = buildMessage(cfg, normalize({ ...good, message: "<script>alert(1)</script> hello there" }));
    expect(m.html).not.toContain("<script>");
    expect(escapeHtml(`<a href="x">&`)).toBe("&lt;a href=&quot;x&quot;&gt;&amp;");
    expect(m.replyTo).toContain("asha@example.com");
    expect(m.to).toBe("jebakhatun57@gmail.com");
  });
  it("needs both env vars", () => {
    expect(getMailConfig({ GMAIL_USER: "a@gmail.com" } as unknown as NodeJS.ProcessEnv)).toBeNull();
    expect(getMailConfig({ GMAIL_USER: "a@gmail.com", GMAIL_APP_PASSWORD: "abcd efgh ijkl mnop" } as unknown as NodeJS.ProcessEnv)?.pass).toBe("abcdefghijklmnop");
  });
});

describe("POST /api/contact", () => {
  const post = (body: unknown, headers: Record<string, string> = {}) => {
    const { POST } = routeModule;
    return POST(new Request("http://localhost/api/contact", { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) }));
  };
  let routeModule: typeof import("@/app/api/contact/route");
  beforeEach(async () => {
    resetRateLimit();
    sendMail.mockReset();
    delete process.env.GMAIL_USER;
    delete process.env.GMAIL_APP_PASSWORD;
    routeModule = await import("@/app/api/contact/route");
  });

  it("never reports success without credentials (503, nothing sent)", async () => {
    const res = await post(good);
    expect(res.status).toBe(503);
    expect((await res.json()).code).toBe("not_configured");
    expect(sendMail).not.toHaveBeenCalled();
  });
  it("sends and reports success only after the transport accepted the mail", async () => {
    process.env.GMAIL_USER = "me@gmail.com";
    process.env.GMAIL_APP_PASSWORD = "abcdefghijklmnop";
    sendMail.mockResolvedValue({ accepted: ["x"] });
    const res = await post({ ...good, subject: "Hello\r\nBcc: evil@x.com" });
    expect(res.status).toBe(200);
    expect((await res.json()).ok).toBe(true);
    expect(sendMail).toHaveBeenCalledTimes(1);
    const arg = sendMail.mock.calls[0][0];
    expect(arg.subject).not.toMatch(/[\r\n]/);
    expect(arg.to).toBe("jebakhatun57@gmail.com");
  });
  it("reports failure (502) when the transport rejects", async () => {
    process.env.GMAIL_USER = "me@gmail.com";
    process.env.GMAIL_APP_PASSWORD = "abcdefghijklmnop";
    sendMail.mockRejectedValue(new Error("smtp down"));
    const res = await post(good);
    expect(res.status).toBe(502);
    expect((await res.json()).ok).toBe(false);
  });
  it("rejects invalid input with field errors", async () => {
    const res = await post({ ...good, email: "bad" });
    expect(res.status).toBe(400);
    expect((await res.json()).errors.email).toBeTruthy();
  });
  it("ignores the honeypot without sending", async () => {
    process.env.GMAIL_USER = "me@gmail.com";
    process.env.GMAIL_APP_PASSWORD = "abcdefghijklmnop";
    const res = await post({ ...good, website: "http://spam" });
    expect((await res.json()).ignored).toBe(true);
    expect(sendMail).not.toHaveBeenCalled();
  });
  it("blocks cross-origin posts", async () => {
    const res = await post(good, { origin: "https://evil.example", host: "localhost" });
    expect(res.status).toBe(403);
  });
});
