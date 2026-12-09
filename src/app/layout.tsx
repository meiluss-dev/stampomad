import type { Metadata } from "next";
import { DM_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import "./scene.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SceneBackdrop } from "@/components/landing/hero-scene";
import { LangProvider } from "@/components/language-provider";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "600"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Stampomad — Stamp the World",
  description: "Track every country, map every trip, journal your adventures, and travel with friends as you explore the globe.",
  manifest: "/manifest.json",
  icons: {
    icon: "/icon-192.svg",
    apple: "/icon-192.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Stampomad",
  },
  metadataBase: new URL('https://www.stampomad.com'),
  openGraph: {
    title: "Stampomad — Stamp the World",
    description: "Track every country, map every trip, journal your adventures, and travel with friends as you explore the globe.",
    siteName: "Stampomad",
    type: "website",
    images: [{ url: "/api/og?type=home", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Stampomad — Stamp the World",
    description: "Track every country, map every trip, journal your adventures.",
    images: ["/api/og?type=home"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html suppressHydrationWarning lang="en" data-theme="light" className={`${dmSans.variable} ${playfair.variable}`}>
      <head>
        <meta name="theme-color" content="#c9a96e" />
        <meta name="mobile-web-app-capable" content="yes" />
        <script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem('stampomad-theme');if(t==='dark'||t==='light')document.documentElement.setAttribute('data-theme',t)}catch(e){}` }} />
        <script src="https://cdn.jsdelivr.net/npm/topojson-client@3" defer />
        <script dangerouslySetInnerHTML={{ __html: `if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js')})}` }} />
      </head>
      {/* Extensions (e.g. Grammarly) inject attributes on <body> before hydration. */}
      <body className="sky-scope" suppressHydrationWarning>
        <SceneBackdrop />
        <ThemeProvider><LangProvider>{children}</LangProvider></ThemeProvider>
      </body>
    </html>
  );
}
