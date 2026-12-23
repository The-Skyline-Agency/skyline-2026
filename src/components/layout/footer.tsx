import { Button } from "@/components/ui/button";
import { LoopVideo } from "@/components/ui/loop-video";
import { Reveal } from "@/components/ui/reveal";
import { Wordmark } from "@/components/ui/wordmark";
import type { Action } from "@/content/types";

type Props = {
  id: string;
  cta: { title: string; text: string; action: Action };
  address: string[];
  columns: { title: string; links: Action[] }[];
  legal: string;
  top: Action;
};

/** Closing call to action, contact details and links over one dark loop. */
export function Footer({ id, cta, address, columns, legal, top }: Props) {
  return (
    <footer id={id} data-nav="light" className="relative overflow-clip bg-night text-white">
      <div aria-hidden className="absolute inset-0">
        <LoopVideo src="/media/footer.mp4" poster="/media/footer.webp" className="absolute inset-x-0 top-0 h-[80%] mask-b-from-70%" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgb(13_14_19/0.9),rgb(13_14_19/0.35)_35%,rgb(13_14_19/0.8)_65%,rgb(13_14_19/0.94))]" />
      </div>
      <div className="relative px-page pt-28 pb-6 md:pt-36">
        <Reveal className="flex flex-col items-center text-center">
          <h2 className="text-display max-w-[17ch] text-balance text-lilac">{cta.title}</h2>
          <p className="text-lead mt-6 max-w-[30ch] text-balance leading-[1.2]">{cta.text}</p>
          <Button action={cta.action} className="mt-8" />
        </Reveal>
        <Wordmark className="mt-32 w-full text-white md:mt-64" />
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
              <p className="text-label text-lilac">{title}</p>
              <ul className="mt-3">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <a
                      href={href}
                      {...(href.startsWith("http") && { target: "_blank", rel: "noopener" })}
                      className="inline-block min-w-6 py-1 underline-offset-4 [overflow-wrap:anywhere] hover:underline"
                    >
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="text-label mt-16 flex items-center justify-between gap-4 text-[0.75rem]">
          <p>{legal}</p>
          <a href={top.href} className="py-2 underline-offset-4 hover:underline">
            {top.label}
          </a>
        </div>
      </div>
    </footer>
  );
}
