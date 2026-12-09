import Script from "next/script";
import { part } from "@/lib/site";

const markup = ["icons.html", "nav-home.html", "home.html", "footer.html", "overlays.html", "term.html"].map(part).join("\n");

export default function Home() {
  return (
    <>
      <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: markup }} />
      <Script src="/page.js" strategy="afterInteractive" />
      <Script src="/home.js" strategy="afterInteractive" />
      <Script src="/guide.js" strategy="afterInteractive" />
      <Script src="/lab.js" strategy="afterInteractive" />
      <Script src="/orbit.js" strategy="afterInteractive" />
      <Script src="/fun.js" strategy="afterInteractive" />
    </>
  );
}
