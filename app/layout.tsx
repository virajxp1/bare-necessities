import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata, Viewport } from "next";
import { Instrument_Sans, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { pageMetadata } from "@/app/page-metadata";
import { siteConfig, siteUrl } from "@/app/site-config";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument-sans",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  ...pageMetadata(siteConfig.title, siteConfig.description, "/"),
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#f2ede3",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const hasResume = existsSync(join(process.cwd(), "public", "resume.pdf"));
  const basePath = process.env.PAGES_BASE_PATH ?? "";
  const resumeHref = hasResume ? `${basePath}/resume.pdf` : null;

  return (
    <html lang="en" className={`${instrumentSans.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <a href="#main-content" className="li-skip-link">
          Skip to content
        </a>
        <SiteNav resumeHref={resumeHref} />
        <main id="main-content" className="min-w-0 flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
