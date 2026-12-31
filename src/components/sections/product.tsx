import { Button } from "@/components/ui/button";
import { PixelEdge } from "@/components/ui/pixel-edge";
import { Reveal } from "@/components/ui/reveal";
import { ReviewDemo } from "@/components/ui/review-demo";
import { reviewDemo, type Product as Item } from "@/content/products";

type Props = Item & { /** Slides in under a pixel edge, for the first one after the dark hero. The others get a line above them. */ edge?: boolean };

/** One product on one big screen: what it is beside a picture of it, and three features along the foot. */
export function Product({ slug, title, text, logo, picture, still, features, action, edge = false }: Props) {
  return (
    // The ground of reviewproof.io, shared by all products.
    <section id={slug} className="relative z-10 -scroll-mt-[70px] bg-[#f5f5f2] text-night">
      {edge ? (
        <PixelEdge className="text-[#f5f5f2]" />
      ) : (
        <div className="px-page">
          <hr className="border-night/15" />
        </div>
      )}
      <div className="flex min-h-svh flex-col justify-between gap-12 px-page pt-20 pb-16 md:pt-24 md:pb-20">
        <div className="grid grow items-center gap-10 md:grid-cols-2">
          <Reveal className="flex flex-col items-start">
            {/* eslint-disable-next-line @next/next/no-img-element -- vector, nothing to optimise */}
            <img src={logo.src} alt={logo.alt} width={logo.width} height={logo.height} className="h-9 w-auto md:h-11" />
            <h2 className="text-section mt-10 max-w-[14ch]">{title}</h2>
            <p className="text-lead mt-6 max-w-[38ch] leading-[1.25]!">{text}</p>
            <Button action={action} variant="dark" className="mt-8" />
          </Reveal>
          <Reveal delay={0.1}>
            {picture ? (
              <picture>
                {still && <source media="(prefers-reduced-motion: reduce)" srcSet={still} />}
                <img src={picture.src} alt={picture.alt} width={picture.width} height={picture.height} loading="lazy" className="mx-auto h-auto max-h-[60svh] w-full max-w-[40rem] object-contain" />
              </picture>
            ) : (
              <ReviewDemo {...reviewDemo} />
            )}
          </Reveal>
        </div>
        <ul className="grid gap-8 md:grid-cols-3 md:gap-3">
          {features.map((feature, i) => (
            <Reveal key={feature.title} as="li" delay={i * 0.1} className="border-t border-night/20 pt-5">
              <h3 className="text-[1.375rem] leading-tight font-medium tracking-[-0.03em]">{feature.title}</h3>
              <p className="mt-2 max-w-[40ch] leading-snug opacity-80">{feature.text}</p>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
