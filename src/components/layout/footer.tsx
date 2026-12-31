import { CookieSettings } from "@/components/layout/cookie-notice";
import { Button } from "@/components/ui/button";
import { LoopVideo } from "@/components/ui/loop-video";
import { Parallax } from "@/components/ui/parallax";
import { Reveal } from "@/components/ui/reveal";
import { PixelLabel } from "@/components/ui/pixel-label";
import { ParticleWordmark } from "@/components/ui/particle-wordmark";
import { cookieSettings } from "@/content/popups";
import type { Action } from "@/content/types";

type Props = {
  id: string;
  cta: { title: string; text: string; action: Action };
  address: string[];
  columns: { title: string; links: Action[] }[];
  legal: string;
  top: Action;
};

/** Closing call to action, contact details and links over one dark loop, which fades in from the plain night of the section above. */
export function Footer({ id, cta, address, columns, legal, top }: Props) {
  return (
    <footer id={id} className="relative overflow-clip bg-night text-white">
      <div aria-hidden className="absolute inset-0">
        <Parallax from={18} className="absolute inset-0">
          <LoopVideo src="/media/footer.mp4" poster="/media/footer.webp" className="absolute inset-x-0 top-[7.5%] h-[80%] mask-t-from-75% mask-b-from-70% saturate-70 contrast-120" />
        </Parallax>
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(13_14_19)_10%,rgb(13_14_19/0.96)_15%,rgb(13_14_19/0.84)_25%,rgb(13_14_19/0.6)_37%,rgb(13_14_19/0.4)_47%,rgb(13_14_19/0.35)_53%,rgb(13_14_19/0.8)_72%,rgb(13_14_19/0.94))]" />
      </div>
      <div className="relative px-page pb-6">
        <Reveal className="flex min-h-svh flex-col items-center justify-center py-28 text-center">
          <h2 className="text-display max-w-[17ch] text-balance text-accent">{cta.title}</h2>
          <p className="text-lead mt-6 max-w-[30ch] text-balance leading-[1.2]">{cta.text}</p>
          <Button action={cta.action} className="mt-8" />
        </Reveal>
        <ParticleWordmark className="mt-16 w-full text-white md:mt-52" />
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 border-t border-white/25 pt-8 md:grid-cols-[1.3fr_0.9fr_1fr_0.9fr_1fr_auto] md:gap-x-6">
          <address className="text-label col-span-2 leading-normal not-italic md:col-span-1">
            {address.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={title} className={links.some(({ label }) => label.includes("@")) ? "col-span-2 md:col-span-1" : ""}>
              <p className="text-label text-accent">{title}</p>
              <ul className="mt-3">
                {links.map(({ label, href, lead }) => (
                  <li key={label}>
                    <a
                      href={href}
                      {...(lead && { "data-lead": "", "aria-haspopup": "dialog" })}
                      {...(href.startsWith("http") && { target: "_blank", rel: "noopener" })}
                      className="group/link inline-block min-w-6 py-1 [overflow-wrap:anywhere]"
                    >
                      <PixelLabel>{label}</PixelLabel>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="text-label mt-16 flex items-center flex-wrap justify-between gap-x-4 text-[0.75rem]">
          <p>{legal}</p>
          <CookieSettings label={cookieSettings} />
          <a href={top.href} className="group/link py-2">
            <PixelLabel>{top.label}</PixelLabel>
          </a>
        </div>
      </div>
    </footer>
  );
}
