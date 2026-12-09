import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Iwalani Rosita | CSE (AI & ML) Student & Developer",
  description: "Portfolio of Iwalani Rosita, an Integrated M.Tech CSE (AI & ML) student at SRM University-AP who learns by building: systems from scratch, machine learning and practical apps.",
  openGraph: {
    title: "Iwalani Rosita | CSE (AI & ML) Student & Developer",
    description: "An engineering journal: projects, experiments and notes from a CSE (AI & ML) student who likes knowing how things work.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#EAF0F5",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,300..500&family=Schibsted+Grotesk:wght@400..700&family=IBM+Plex+Mono:wght@400;500&family=Caveat:wght@500&display=swap" />
        {/* Apply the saved theme before first paint so the page doesn't flash. */}
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('ir-theme');if(t==='dark')document.documentElement.dataset.theme=t}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
