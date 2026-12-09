import type { Metadata } from "next";
import { Shell } from "@/lib/shell";
import { part } from "@/lib/site";

export const metadata: Metadata = { title: "About · Iwalani Rosita", description: "About Iwalani Rosita: CSE (AI & ML) at SRM University-AP, interests, tools, clubs, hackathons and certificates." };

export default function AboutPage() {
  return <Shell page="about" body={part("pages/about.html")} />;
}
