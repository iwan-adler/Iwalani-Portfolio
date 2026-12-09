import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Script from "next/script";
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
  const markup = ["icons.html", "nav-page.html", `work/${slug}.html`, "footer.html", "overlays.html"].map(part).join("\n");
  return (
    <>
      <div className="page-sub" style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: markup }} />
      <Script src="/page.js" strategy="afterInteractive" />
      <Script src="/guide.js" strategy="afterInteractive" />
      <Script src="/arch.js" strategy="afterInteractive" />
      <Script src="/lab.js" strategy="afterInteractive" />
      <Script src="/fun.js" strategy="afterInteractive" />
    </>
  );
}
