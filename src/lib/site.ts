import { readFileSync } from "node:fs";
import path from "node:path";
import projects from "@/data/projects.json";

// The page markup lives as plain HTML in src/site so the design can be edited without touching React.
// Files are read at build time. Project facts live once, in src/data/projects.json.
export const part = (name: string) => readFileSync(path.join(process.cwd(), "src/site", name), "utf8");

export type Page = "home" | "projects" | "journal" | "about" | "contact" | "case";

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

type Project = (typeof projects)[number] & { href?: string; linkText?: string; note?: string };
const all = projects as Project[];

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The navigation, with the current page marked. */
export function nav(page: Page) {
  const key = page === "case" ? "projects" : page;
  return part("nav.html").replace(`data-page="${key}"`, `data-page="${key}" aria-current="page"`);
}

/** Fill <!--CARD:slug-->, <!--OBS:title-->, <!--ENTRY:id-->, <!--COUNT--> and <!--CATALOGUE--> placeholders. */
export function fill(html: string) {
  const journal = html.includes("<!--OBS:") || html.includes("<!--ENTRY:") ? part("pages/journal.html") : "";
  return html
    .replace(/<!--CARD:([a-z-]+)-->/g, (_, slug) => part(`cards/${slug}.html`))
    .replace(/<!--OBS:([^>]+?)-->/g, (_, title) => {
      const m = journal.match(new RegExp(`        <article class="ob rv">(?:(?!</article>).)*?<h3>${title}</h3>.*?</article>\\n`, "s"));
      if (!m) throw new Error("No observation " + title);
      return m[0].replace(/<details class="ob-more">[\s\S]*?<\/details>/, `<a class="ob-link" href="/journal#observations">Why, and what I'm trying<svg aria-hidden="true"><use href="#i-arrow"/></svg></a>`);
    })
    .replace(/<!--ENTRY:(exp-\d+)-->/g, (_, id) => {
      const m = journal.match(new RegExp(`<details class="entry" id="${id}".*?</details>`, "s"));
      if (!m) throw new Error("No entry " + id);
      const e = m[0];
      const get = (re: RegExp) => (e.match(re) || [, ""])[1] as string;
      const no = get(/<span class="e-no">(.*?)<\/span>/), title = get(/<span class="e-title">(.*?)<\/span>/), proj = get(/<span class="e-proj">(.*?)<\/span>/);
      const q = get(/<dt>Objective<\/dt><dd>(.*?)<\/dd>/), lesson = get(/<dt>Lesson<\/dt><dd>(.*?)<\/dd>/), outcome = get(/<dt>Outcome<\/dt><dd>(.*?)<\/dd>/);
      return `        <a class="jp-card rv" href="/journal#${id}" data-tilt>
          <span class="jp-top"><span class="label">${no}</span><span class="label">${proj}</span></span>
          <span class="jp-title">${title}</span>
          <span class="jp-row"><span class="label">Objective</span><span>${q}</span></span>
          <span class="jp-row"><span class="label">Outcome</span><span>${outcome}</span></span>
          <span class="jp-lesson">${lesson}</span>
          <span class="jp-go">Read the entry<svg aria-hidden="true"><use href="#i-arrow"/></svg></span>
        </a>\n`;
    })
    .replace("<!--WORDMARK-->", () => part("wordmark.html"))
    .replace("<!--COUNT-->", String(all.length))
    .replace("<!--CASES-->", String(all.filter((p) => p.caseStudy).length))
    .replace("<!--HACKS-->", String(all.filter((p) => p.hackathon).length))
    .replace("<!--CATALOGUE-->", catalogue());
}

const AREAS: Record<string, string> = { sys: "Systems programming", ai: "AI & machine learning", app: "Applications", idea: "Research and ideas" };
const STATUS_GROUP: Record<string, string> = { completed: "done", prototype: "building", "in-progress": "building", experimenting: "experimenting", researching: "researching", learning: "researching" };

/** The project catalogue, rendered from the data file. Tiles with a real screenshot get more room. */
function catalogue() {
  const count = (f: (p: Project) => boolean) => all.filter(f).length;
  const chip = (attr: string, v: string, label: string, n: number, on = false) =>
    `<button type="button" class="chip" data-${attr}="${v}" aria-pressed="${on}">${label}<span class="n">${n}</span></button>`;
  const areaChips = [
    chip("area", "all", "All", all.length, true),
    chip("area", "sys", "Systems programming", count((p) => p.area === "sys")),
    chip("area", "ai", "AI &amp; ML", count((p) => p.area === "ai")),
    chip("area", "app", "Applications", count((p) => p.area === "app")),
    chip("area", "hack", "Hackathon projects", count((p) => p.hackathon)),
    chip("area", "idea", "Research and ideas", count((p) => p.area === "idea")),
  ].join("");
  const statusChips = [
    chip("status", "all", "Any status", all.length, true),
    chip("status", "done", "Completed", count((p) => STATUS_GROUP[p.status] === "done")),
    chip("status", "building", "Prototype or in progress", count((p) => STATUS_GROUP[p.status] === "building")),
    chip("status", "experimenting", "Experimenting", count((p) => STATUS_GROUP[p.status] === "experimenting")),
    chip("status", "researching", "Researching or learning", count((p) => STATUS_GROUP[p.status] === "researching")),
  ].join("");

  const tiles = all.map((p) => {
    const no = String(p.no).padStart(2, "0");
    const ext = p.href && /^https?:/.test(p.href);
    const kind = p.shot ? "t-shot" : p.area === "idea" ? "t-idea" : "t-text";
    const cats = [AREAS[p.area], p.hackathon ? "Hackathon" : ""].filter(Boolean).join(" · ");
    const tags = p.tech.map((t) => `<button type="button" class="tag" data-tag="${esc(t)}" aria-label="Show projects using ${esc(t)}">${esc(t)}</button>`).join("");
    const link = p.href
      ? `<a class="tile-link" href="${p.href}"${ext ? ' target="_blank" rel="noopener"' : ""}>${p.caseStudy ? "Read the case study" : "View on GitHub"}<svg aria-hidden="true"><use href="#${ext ? "i-ext" : "i-arrow"}"/></svg></a>`
      : `<span class="tile-nolink">${esc(p.note || "No link yet.")}</span>`;
    const search = [p.name, p.description, p.tech.join(" "), cats, p.statusLabel, p.date].join(" ").toLowerCase();
    return `        <article class="tile ${kind}${p.caseStudy ? " t-case" : ""}" data-area="${p.area}" data-hack="${p.hackathon ? 1 : 0}" data-status="${STATUS_GROUP[p.status]}" data-q="${esc(search)}"${p.shot ? " data-tilt" : ""}>
          ${p.shot ? `<div class="tile-img" data-depth><img src="${p.shot}" alt="" width="1440" height="900" loading="lazy" decoding="async"></div>` : ""}
          <div class="tile-body">
            <div class="tile-top"><span class="tile-no">No. ${no}</span><span class="st" data-s="${p.status}">${esc(p.statusLabel)}</span></div>
            <h3 class="tile-name">${p.href ? `<a href="${p.href}"${ext ? ' target="_blank" rel="noopener"' : ""} class="tile-title">${esc(p.name)}</a>` : esc(p.name)}${p.caseStudy ? '<small>Case study</small>' : ""}</h3>
            <p class="tile-desc">${esc(p.description)}</p>
            <div class="tile-tags">${tags}</div>
            <div class="tile-foot"><span class="tile-meta">${esc(cats)} · ${esc(p.date)}</span>${link}</div>
          </div>
        </article>`;
  }).join("\n");

  return `      <div class="cat-tools" id="cat-tools">
        <div class="cat-row">
          <label class="search"><svg aria-hidden="true"><use href="#i-search"/></svg><span class="sr-only">Search projects</span><input type="search" id="cat-q" placeholder="Search by name or technology" autocomplete="off"></label>
          <button type="button" class="reset" id="cat-reset" disabled>Reset</button>
          <span class="count" id="cat-count" aria-live="polite">${all.length} projects</span>
        </div>
        <div class="cat-row"><span class="label cat-lab" id="lab-area">Category</span><div class="chips" role="group" aria-labelledby="lab-area" id="cat-area">${areaChips}</div></div>
        <div class="cat-row"><span class="label cat-lab" id="lab-status">Status</span><div class="chips" role="group" aria-labelledby="lab-status" id="cat-status">${statusChips}</div></div>
      </div>
      <div class="catalogue" id="cat">
${tiles}
      </div>
      <div class="empty" id="cat-empty" hidden><p>Nothing in the archive matches <span id="cat-empty-q">those filters</span>.</p><p>Try <button type="button" class="sugg" data-catq="python">Python</button>, <button type="button" class="sugg" data-catq="rust">Rust</button> or <button type="button" class="sugg" data-catq="hackathon">hackathon</button>, or <button type="button" class="reset" data-cat-reset>reset the filters</button>.</p></div>`;
}

/** Data the command line needs on every page. */
export const termData = JSON.stringify({
  cases: all.filter((p) => p.caseStudy).map((p) => ({ slug: (p.href || "").replace("/projects/", ""), title: p.name, status: p.statusLabel })),
  total: all.length,
  areas: { ai: all.filter((p) => p.area === "ai").length, sys: all.filter((p) => p.area === "sys").length, app: all.filter((p) => p.area === "app").length, idea: all.filter((p) => p.area === "idea").length, hack: all.filter((p) => p.hackathon).length },
});
