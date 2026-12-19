import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { Started } from "@/components/layout/started";
import "./globals.css";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "The Skyline Agency | Strategy, branding and websites in Dallas, TX",
  description:
    "A full-service agency in Dallas, TX. Strategy, branding, websites and media production, launched by one crew.",
  // Preview only. The live site still serves theskylineagency.com.
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0d0e13" };

// Marks JavaScript as available before first paint, so only then may content start hidden.
// If the app has not started after 6s its files were lost: the page falls back to plain blocks.
const markScript = `(d=>{d.classList.add("js");setTimeout(()=>"started"in d.dataset||d.classList.remove("js"),6000)})(document.documentElement)`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: markScript }} />
      </head>
      <body>
        <Started />
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
