import type { Metadata } from "next";
import { Shell } from "@/lib/shell";
import { part } from "@/lib/site";

export const metadata: Metadata = { title: "Projects · Iwalani Rosita", description: "Every project Iwalani Rosita has built or started: eight case studies and a searchable catalogue with honest status labels." };

export default function ProjectsPage() {
  return <Shell page="projects" body={part("pages/projects.html")} />;
}
