import type { Metadata } from "next";
import { Shell } from "@/lib/shell";
import { part } from "@/lib/site";

export const metadata: Metadata = { title: "Contact · Iwalani Rosita", description: "How to reach Iwalani Rosita for internships, research projects and hackathon teams." };

export default function ContactPage() {
  return <Shell page="contact" body={part("pages/contact.html")} />;
}
