import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FooterScene } from "@/components/three/footer-scene";

export const metadata: Metadata = { title: "Footer scene lab", robots: { index: false, follow: false } };

/** Development-only: the footer scene (part 08a) full width, as it will sit at the top of the footer. Scroll down to play it. */
export default function FooterSceneLab() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <main data-theme="dark" className="bg-void">
      <div className="px-page grid h-svh content-end pb-16">
        <p className="para-s text-mute">Development only. Part 08a, footer scene: scroll down, move the mouse over it, scroll back up to undo.</p>
      </div>
      <FooterScene className="h-[70svh]" />
      <div className="h-[60svh]" />
    </main>
  );
}
