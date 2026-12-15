import { Nav } from "@/components/layout/nav";
import { Reveal } from "@/components/ui/reveal";
import { hero, vision } from "@/content/home";
import { nav, talk } from "@/content/site";

export default function Home() {
  return (
    <>
      <Nav items={nav} talk={talk} />
      <main id="main" className="bg-forest px-page pt-[100px] text-white">
        <h1 className="text-display min-h-svh max-w-[12ch]">{hero.title}</h1>
        <section id="work" data-nav="light" className="min-h-[150svh]">
          <Reveal>{vision.title}</Reveal>
        </section>
      </main>
    </>
  );
}
