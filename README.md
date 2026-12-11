# Jeba Khatun — Portfolio (Next.js)

Next.js 15 (App Router) + TypeScript + Tailwind CSS + Framer Motion + Lucide React.
It is a migration of the original HTML/CSS/JS portfolio. The original CSS lives unchanged in `app/globals.css`
(Tailwind's reset is switched off in `tailwind.config.ts` so every pixel renders as before).

## Run it
```bash
npm install
cp .env.example .env.local      # then fill in the contact-form values (see below)
npm run dev                      # http://localhost:3000
npm run build && npm start       # production
npm test                         # unit tests (contact validation, mailto, rate limit, API route)
```
Needs Node.js 18.18+ (20 recommended).

## 1. Contact form: make it deliver to your Gmail
The form posts to `app/api/contact/route.ts`, which sends mail with Nodemailer through Gmail SMTP.
Credentials are read from environment variables only. They are never sent to the browser.

1. Open your Google Account -> **Security** -> turn on **2-Step Verification**.
2. Open **App passwords** (search "App passwords" in the account page), create one called "Portfolio".
   Google shows a 16-character password.
3. Set these variables (`.env.local` locally, **Project Settings -> Environment Variables** on Vercel, then redeploy):

| Variable | Value |
| --- | --- |
| `GMAIL_USER` | the Gmail address that sends (e.g. `jebakhatun57@gmail.com`) |
| `GMAIL_APP_PASSWORD` | the 16-character app password (NOT your normal password) |
| `CONTACT_TO` | optional, where mail arrives. Defaults to `jebakhatun57@gmail.com` |

Until these are set the form says plainly that sending is not switched on and nothing was sent, and the
visitor can use **Open email draft** (a working `mailto:` link). Success is shown only after Gmail accepted the message.
Spam protection: server-side validation, header-injection stripping, a hidden honeypot field, same-origin check and a
best-effort rate limit (5 messages / 15 min per visitor, per server instance).

The email address, subject and body templates for the `mailto:` links are in `lib/contact/mailto.ts`.

## 2. Theme animation (`lib/theme/transition.ts`)
`document.startViewTransition()` plus a circular `clip-path` reveal that starts at the centre of the clicked navbar icon
(`getBoundingClientRect()`, pointer position as fallback), 650 ms, `cubic-bezier(.16,1,.3,1)`, in both directions.
Saved in `localStorage` key `hp-theme`. An inline script applies the saved theme before first paint (no flash, no hydration error).
With reduced motion, or in browsers without View Transitions, the theme switches instantly.

## 3. Skills atom and sound engine (`components/Skills.tsx`, `lib/sound/`)
The Skills visual renders five concentric technology orbits. Each orbit and its icons rotate in opposite directions so labels remain upright; reduced-motion preferences disable the movement. The orbit class is namespaced (`skill-orbit`) to avoid collisions with Tailwind utility classes.

`engine.ts` is the Web Audio engine: one interactive `AudioContext` created on the first gesture, a master `GainNode`
(master gain `0.8`, recipe `VOL = 1`), a `DynamicsCompressor`, 70 ms hover throttle, mute saved in `localStorage` key `hookpost-sound`
(`"on"` / `"off"`), resume on interaction, suspend/resume when the tab is hidden/visible, and ref-counted listeners
that are removed on unmount (no duplicate contexts or listeners).

### HookPost sound values
The original sound cues from `hookpost/design/landing.html` are integrated in `lib/sound/recipes.ts`: `tick`, `tap`, `toggle`, `open`, and `close`, including the original oscillator/noise values and compressor settings. The 70 ms hover throttle, `VOL = 1`, and master gain `0.8` is configured for more audible UI feedback.

## 4. Deploy
Push to GitHub and import the repo in Vercel (framework: Next.js, no settings needed). Add the environment variables above.
Optional: `NEXT_PUBLIC_SITE_URL=https://your-domain` enables canonical URL, sitemap and share-preview URLs.

## Structure
```
app/            layout, page, globals.css, api/contact, robots, sitemap
components/     Header, Hero, Avatar, Contributions, Projects, Skills, Experience, Contact, Footer, GravityGrid, Providers, Reveal
lib/            data (all content), sound, theme, contact (validate, mailto, mailer, rate-limit)
public/assets/  avatar poses, project screenshots, group photo, resume PDF
tests/          unit tests
```
Edit your content in `lib/data/site.ts`.
