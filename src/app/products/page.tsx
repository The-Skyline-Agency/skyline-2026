import type { Metadata } from "next";
import { Starfield } from "@/components/film/starfield";
import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { Product } from "@/components/sections/product";
import { Parallax } from "@/components/ui/parallax";
import { ScrollCue } from "@/components/ui/scroll-cue";
import { Tag } from "@/components/ui/tag";
import { cta } from "@/content/home";
import { products, productsPage } from "@/content/products";
import { backToTop, contact, footerColumns, legal, nav, talk, toHome } from "@/content/site";

export const metadata: Metadata = {
  title: "Our products: reviewproof and Repoply | The Skyline Agency",
  description: "Apps built by The Skyline Agency for online stores: reviewproof for verified customer reviews, and Repoply for Shopify subscriptions.",
};

export default function Products() {
  return (
    <>
      <Nav items={nav.map(toHome)} talk={talk} home="/" />
      <main id="main" tabIndex={-1} className="outline-none">
        {/* Taller than the screen, so the planet has room to rise before the next section's pixels come in. */}
        <section className="relative isolate min-h-[140svh] overflow-clip bg-night text-white">
          {/* From above its place, so it scrolls at half the speed of the text. It sits high, so the text at the foot of the screen is over its dark side. Its foot fades into the ground. */}
          <Parallax from={-50} through className="absolute inset-x-0 -top-[28svh] -z-10 h-[120svh] mask-b-from-85%">
            {/* eslint-disable-next-line @next/next/no-img-element -- a full-bleed backdrop, already compressed */}
            <img src="/media/earth-limb.webp" alt="" className="absolute inset-0 size-full object-cover object-bottom" />
            <Starfield active className="absolute inset-0" />
          </Parallax>
          <div className="relative flex min-h-svh flex-col justify-end px-page pt-[100px] pb-10 md:pb-12">
            <div className="enter [--enter:150ms]">
              <Tag>{productsPage.tag}</Tag>
            </div>
            <h1 className="enter text-display mt-6 max-w-[14ch] [--enter:250ms]">{productsPage.title}</h1>
            <p className="enter text-lead mt-6 max-w-[34ch] max-md:pr-14 leading-[1.25]! [--enter:350ms]">{productsPage.text}</p>
            {/* Bigger than in the film: here it is the only sign that the page goes on. */}
            <div className="enter absolute right-4 bottom-10 origin-bottom-right scale-140 [--enter:900ms] md:right-7 md:bottom-12">
              <ScrollCue action={productsPage.next} flight={1.5} />
            </div>
          </div>
        </section>
        {products.map((product, i) => (
          <Product key={product.slug} {...product} edge={i === 0} />
        ))}
      </main>
      <Footer id="contact" cta={cta} address={contact.address} columns={footerColumns.map((column) => ({ ...column, links: column.links.map(toHome) }))} legal={legal} top={backToTop} />
    </>
  );
}
