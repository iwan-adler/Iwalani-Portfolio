import { readFileSync } from "node:fs";
import path from "node:path";

// The page markup lives as plain HTML in src/site so the design can be edited without touching React.
// Files are read at build time.
export const part = (name: string) => readFileSync(path.join(process.cwd(), "src/site", name), "utf8");

export const caseStudies = {
  "srm-orbit": { title: "SRM Orbit", description: "Case study: a campus assistant students ask in plain language, built by a team of three at Google Solution Hunt 2026." },
  "luna-space": { title: "Luna Space", description: "Case study: a private, installable workspace for two collaborators, specified in six documents and built on Supabase." },
  "lunar-echoes": { title: "Lunar Echoes", description: "Case study: a NASA Space Apps 2026 archive of equipment left on the Moon and Mars, with every fact sourced and labelled." },
  cardioai: { title: "CardioAI", description: "Case study: coronary risk models for three arteries, explained with SHAP and shown on an interactive 3D heart." },
  koda: { title: "Koda", description: "Case study: a local study assistant where the LLM proposes and Python decides." },
  "mini-redis": { title: "mini-redis", description: "Case study: a Redis-compatible server in Python asyncio, checked against real Redis in CI." },
  minihttp: { title: "minihttp", description: "Case study: an HTTP/1.1 server from raw sockets, with WebSockets from the RFC." },
  "neural-net": { title: "Neural net in NumPy", description: "Case study: hand-written backpropagation verified by numerical gradient checks." },
} as const;

export type CaseSlug = keyof typeof caseStudies;
