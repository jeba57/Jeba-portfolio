// Single source of truth for personal details. All values come from the resume / existing portfolio.
export const SITE = {
  name: "Jeba Khatun",
  role: "Full-Stack Developer",
  location: "Kolkata, India",
  timeZone: "Asia/Kolkata",
  intro:
    "I'm a Full-Stack Developer passionate about designing, building, and understanding scalable software systems.",
  availability: "Open to full-time roles · open to relocation",
  email: "jebakhatun57@gmail.com",
  phone: "+91 9007414103",
  phoneHref: "+919007414103",
  linkedin: "https://linkedin.com/in/jebakhatun",
  linkedinLabel: "/in/jebakhatun",
  github: "https://github.com/jeba57",
  githubUser: "jeba57",
  leetcode: "https://leetcode.com/u/jeba_57",
  leetcodeUser: "jeba_57",
  resume: "/assets/Jeba_Khatun_Resume.pdf",
  resumeFile: "Jeba_Khatun_Resume.pdf",
} as const;

export interface Project {
  key: string;
  name: string;
  sub: string;
  letter: string;
  gradient: string;
  fg: string;
  tags: string[];
  repo: string;
  demo: string;
  host: string;
  shot: string;
  desc: string;
}

export const PROJECTS: Project[] = [
  {
    key: "artist",
    name: "Artist",
    sub: "Handmade Craft Marketplace",
    letter: "A",
    gradient: "linear-gradient(135deg,#efe6d2,#e3d3b0)",
    fg: "#3a2f16",
    tags: ["Next.js", "PostgreSQL", "Prisma", "Redis", "Docker"],
    repo: "https://github.com/jeba57/Artist",
    demo: "https://artist-one-puce.vercel.app/",
    host: "artist-one-puce.vercel.app",
    shot: "/assets/projects/artist.webp",
    desc: "A multi-role marketplace (buyer, seller, admin) that connects verified artisans with buyers. It has a seller verification workflow with admin approval APIs and JWT role-based authorization, plus an order fulfillment pipeline using courier webhooks, with Razorpay and Cash-on-Delivery payments.",
  },
  {
    key: "cyra",
    name: "CYRA",
    sub: "Period & Health Tracker",
    letter: "C",
    gradient: "linear-gradient(135deg,#ece8fb,#d7d0f6)",
    fg: "#6a55c4",
    tags: ["Next.js", "Prisma", "PostgreSQL", "NextAuth", "Framer Motion"],
    repo: "https://github.com/jeba57/CYRA",
    demo: "https://cyra-one.vercel.app/",
    host: "cyra-one.vercel.app",
    shot: "/assets/projects/cyra.webp",
    desc: "A full-stack women’s health platform. Its cycle-tracking REST API computes average cycle length from the last 6 cycles, a medical diary stores encrypted documents, and an AI mood tracker uses the Gemini API. Used by 20-30 real testers.",
  },
];

export const EXPERIENCE = {
  company: "Wisdom Tech IT Services",
  badge: "WT",
  period: "Jul 2026 — Present",
  title: "Full Stack Developer Intern",
  mode: "Remote",
  tags: ["React.js", "Node.js", "Express.js", "MongoDB", "REST API"],
  bullets: [
    "Building a home-service booking platform (salon/spa at-home services) with the MERN stack; contributed to **20+** features and API endpoints covering service browsing, slot selection, and real-time booking requests.",
    "Designed an admin approval workflow that validates each booking request against service-provider availability before it is confirmed.",
    "Integrated Razorpay payments and automated email confirmations to complete the order lifecycle from request to payment.",
    "Tested REST API endpoints in Postman across booking, payment, and admin flows, and worked through Git/GitHub code reviews with the engineering team.",
  ],
} as const;

export interface Skill { name: string; usedIn: string }
export interface SkillGroup { name: string; color: string; ring: number; seconds: number; skills: Skill[] }

/** Ring order = inside to outside. */
export const SKILL_GROUPS: SkillGroup[] = [
  { name: "Frontend", color: "#C9828E", ring: 34, seconds: 60, skills: [
    { name: "React.js", usedIn: "Wisdom Tech" }, { name: "Next.js", usedIn: "Artist · CYRA" } ] },
  { name: "Database", color: "#4a7fb5", ring: 52, seconds: 75, skills: [
    { name: "MongoDB", usedIn: "Wisdom Tech" }, { name: "PostgreSQL", usedIn: "Artist · CYRA" },
    { name: "Redis", usedIn: "Artist" }, { name: "Supabase", usedIn: "" }, { name: "DBMS", usedIn: "" } ] },
  { name: "Backend", color: "#3b8a5a", ring: 70, seconds: 90, skills: [
    { name: "Node.js", usedIn: "Wisdom Tech" }, { name: "Express.js", usedIn: "Wisdom Tech" },
    { name: "REST APIs", usedIn: "Wisdom Tech · Artist · CYRA" }, { name: "Multer", usedIn: "" },
    { name: "NextAuth", usedIn: "CYRA" }, { name: "Prisma ORM", usedIn: "Artist · CYRA" },
    { name: "Computer Networks", usedIn: "" } ] },
  { name: "Programming Languages", color: "#c0782f", ring: 86, seconds: 105, skills: [
    { name: "C", usedIn: "" }, { name: "C++", usedIn: "" }, { name: "Java", usedIn: "LeetCode, 90+ problems" },
    { name: "JavaScript (ES6+)", usedIn: "" }, { name: "TypeScript", usedIn: "" }, { name: "SQL", usedIn: "" },
    { name: "Data Structures & Algorithms", usedIn: "" }, { name: "OOP", usedIn: "" } ] },
  { name: "Tools & Technologies", color: "#8a4f9a", ring: 100, seconds: 120, skills: [
    { name: "Docker", usedIn: "Artist" }, { name: "Git", usedIn: "Wisdom Tech" }, { name: "GitHub", usedIn: "Wisdom Tech" },
    { name: "Postman", usedIn: "Wisdom Tech" }, { name: "Cypress", usedIn: "" }, { name: "Render", usedIn: "" },
    { name: "Vercel", usedIn: "" }, { name: "Netlify", usedIn: "" } ] },
];

/** Display order of the category list (differs from ring order). */
export const SKILL_DISPLAY_ORDER = [0, 2, 3, 1, 4] as const;

export const AVATAR_KEYS = ["tl", "u", "tr", "l", "c", "r", "bl", "br", "b1"] as const;
export type AvatarKey = (typeof AVATAR_KEYS)[number];
