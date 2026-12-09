import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Shell } from "@/lib/shell";
import { caseStudies, part, type CaseSlug } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(caseStudies).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const cs = caseStudies[slug as CaseSlug];
  if (!cs) return {};
  return { title: `${cs.title} · Iwalani Rosita`, description: cs.description };
}

export default async function CaseStudy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(slug in caseStudies)) notFound();
  return <Shell page="case" body={part(`projects/${slug}.html`)} />;
}
