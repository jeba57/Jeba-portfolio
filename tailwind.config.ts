import type { Config } from "tailwindcss";

// Preflight is disabled on purpose: the portfolio's original CSS (app/globals.css)
// owns resets and typography, so the site renders exactly as the original.
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./hooks/**/*.{ts,tsx}"],
  corePlugins: { preflight: false },
  theme: { extend: {} },
  plugins: [],
};
export default config;
