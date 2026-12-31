import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { CookieNotice } from "@/components/layout/cookie-notice";
import { LeadPopup } from "@/components/layout/lead-popup";
import { PageTransition } from "@/components/layout/page-transition";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { Started } from "@/components/layout/started";
import { cookies, lead } from "@/content/popups";
import { FILM_QUERY } from "@/lib/film";
import { LEAVING } from "@/lib/leaving";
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
// A refresh always opens at the top (unless the address points at a section), like a first visit.
// On the homepage, where the film runs, the preloader covers the page from the first paint: `data-loading` holds the scroll and the entrances until it lifts.
// Coming from another page of the site, `data-arriving` opens this one covered until page-transition.tsx clears it. On the homepage it stays until everything is in, in place of the preloader.
// If the app has not started after 6s its files were lost: the page falls back to plain blocks and lets go.
const markScript = `(d=>{d.classList.add("js");history.scrollRestoration="manual";location.hash||scrollTo(0,0);if(location.pathname==="/"&&matchMedia(${JSON.stringify(FILM_QUERY)}).matches)d.dataset.loading="";try{if(sessionStorage.getItem("${LEAVING}")){sessionStorage.removeItem("${LEAVING}");d.dataset.arriving=""}}catch{}setTimeout(()=>{if("started"in d.dataset)return;d.classList.remove("js");delete d.dataset.loading;delete d.dataset.arriving},6000)})(document.documentElement)`;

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
        <CookieNotice {...cookies} />
        <LeadPopup {...lead} />
        <PageTransition />
        {/* Fetches a page when its link is hovered or pressed, so the cover is up for less time. Browsers without it skip it. */}
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: `{"prefetch":[{"where":{"href_matches":"/*"},"eagerness":"moderate"}]}` }} />
      </body>
    </html>
  );
}
