import type { Metadata } from "next";
import { Shell } from "@/lib/shell";
import { part } from "@/lib/site";

export const metadata: Metadata = { title: "Journal · Iwalani Rosita", description: "The engineering journal: current investigations, an experiment log of single questions tested while building, and a timeline." };

export default function JournalPage() {
  return <Shell page="journal" body={part("pages/journal.html")} />;
}
