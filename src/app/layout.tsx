import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Iwalani Rosita | CSE (AI & ML) Student & Developer",
  description: "Portfolio of Iwalani Rosita, an Integrated M.Tech CSE (AI & ML) student at SRM University-AP exploring AI, full-stack development, and technology.",
  openGraph: {
    title: "Iwalani Rosita | CSE (AI & ML) Student & Developer",
    description: "A student developer exploring AI, full-stack development, and practical technology.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#050B1E",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:ital,wght@0,400..900;1,400..900&family=IBM+Plex+Mono:wght@400;500&display=swap" />
        {/* Apply the saved theme before first paint so the page doesn't flash. */}
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('ir-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
