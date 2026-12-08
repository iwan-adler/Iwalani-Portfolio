import { readFileSync } from "node:fs";
import path from "node:path";

// The page markup lives as plain HTML in src/site so the design can be edited without touching React.
// Files are read at build time.
export const part = (name: string) => readFileSync(path.join(process.cwd(), "src/site", name), "utf8");

export const caseStudies = {
  "srm-orbit": {
    title: "SRM Orbit",
    description: "Case study: a campus assistant students ask in plain language, built by a team of three at Google Solution Hunt 2026.",
  },
  cardioai: {
    title: "CardioAI",
    description: "Case study: coronary risk models for three arteries, explained with SHAP and shown on an interactive 3D heart.",
  },
} as const;

export type CaseSlug = keyof typeof caseStudies;
