import Script from "next/script";
import { part } from "@/lib/site";

const markup = ["icons.html", "nav-home.html", "home.html", "footer.html", "overlays.html"].map(part).join("\n");

export default function Home() {
  return (
    <>
      <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: markup }} />
      <Script src="/page.js" strategy="afterInteractive" />
      <Script src="/site.js" strategy="afterInteractive" />
    </>
  );
}
