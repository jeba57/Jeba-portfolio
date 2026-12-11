import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SITE } from "@/lib/data/site";
import { THEME_INIT_SCRIPT } from "@/lib/theme/transition";
import { Providers } from "@/components/Providers";
import "./globals.css";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://jebakhatun.vercel.app";
const DESCRIPTION = SITE.intro;

export const metadata: Metadata = {
  ...(SITE_URL ? { metadataBase: new URL(SITE_URL), alternates: { canonical: "/" } } : {}),
  title: `${SITE.name} — ${SITE.role}`,
  description: DESCRIPTION,
  authors: [{ name: SITE.name }],
  icons: { icon: "/favicon.svg" },
  openGraph: { type: "website", title: `${SITE.name} — ${SITE.role}`, description: DESCRIPTION, locale: "en_IN", images: [{ url: "/assets/avatar/c.webp", width: 520, height: 520, alt: SITE.name }] },
  twitter: { card: "summary", title: `${SITE.name} — ${SITE.role}`, description: DESCRIPTION, images: ["/assets/avatar/c.webp"] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#faf9f7" };

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: SITE.name,
  jobTitle: SITE.role,
  address: { "@type": "PostalAddress", addressLocality: "Kolkata", addressCountry: "IN" },
  email: `mailto:${SITE.email}`,
  sameAs: [SITE.linkedin, SITE.github, SITE.leetcode],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600&family=Literata:ital,wght@0,400;0,500;1,400&display=swap" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
