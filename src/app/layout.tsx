import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "The Skyline Agency | Strategy, branding and websites in Dallas, TX",
  description:
    "A full-service agency in Dallas, TX. Strategy, branding, websites and media production, grown by one team.",
  // Preview only. The live site still serves theskylineagency.com.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0f1f10" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        {/* Marks JavaScript as available before first paint, so only then may content start hidden. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
