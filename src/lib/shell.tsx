import Script from "next/script";
import { fill, nav, part, termData, type Page } from "@/lib/site";

const SCRIPTS: Record<Page, string[]> = {
  home: [],
  projects: ["catalogue.js"],
  journal: ["journal.js"],
  about: ["orbit.js"],
  contact: [],
  case: ["arch.js", "lab.js"],
};

/** Every page: icons, navigation, the page body, footer, overlays and the shared scripts. */
export function Shell({ page, body }: { page: Page; body: string }) {
  const markup = [part("icons.html"), nav(page), fill(body), part("footer.html"), part("overlays.html"), part("term.html")].join("\n");
  const scripts = ["page.js", "motion.js", "fx.js", "guide.js", "term.js", ...SCRIPTS[page], "fun.js"];
  return (
    <>
      <div style={{ display: "contents" }} data-page={page} dangerouslySetInnerHTML={{ __html: markup }} />
      <script id="ir-data" type="application/json" dangerouslySetInnerHTML={{ __html: termData }} />
      {scripts.map((s) => (
        <Script key={s} src={"/" + s} strategy="afterInteractive" />
      ))}
    </>
  );
}
