import type { Metadata, Viewport } from "next";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import PortfolioCursor from "@/components/portfolio-cursor";
import SmoothScroll from "@/components/smooth-scroll";
import { siteConfig } from "@/data/site-config";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-face", display: "swap" });

export const metadata: Metadata = {
  // absolute URLs / canonical only when the production domain is known
  ...(siteConfig.url ? { metadataBase: new URL(siteConfig.url), alternates: { canonical: "/" } } : {}),
  title: { default: siteConfig.title, template: "%s | Sinan" },
  description: siteConfig.description,
  applicationName: siteConfig.displayName,
  authors: [{ name: siteConfig.name }],
  keywords: [
    "Muhammed Sinan",
    "creative developer",
    "web developer",
    "graphic designer",
    "video editor",
    "portfolio",
    "Kerala",
  ],
  openGraph: {
    type: "website",
    siteName: siteConfig.displayName,
    title: siteConfig.title,
    description: siteConfig.description,
    locale: "en_IN",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: siteConfig.title }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${anton.variable} ${mono.variable}`}>
      <body className="min-h-svh antialiased">
        <a
          href="#main"
          className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-white px-5 py-3 text-sm font-medium text-neutral-950 shadow-lg focus:translate-y-0"
        >
          Skip to content
        </a>
        <SmoothScroll />
        <Navbar />
        {children}
        <Footer />
        <PortfolioCursor />
      </body>
    </html>
  );
}
