import { Film } from "@/components/film/film";
import { Nav } from "@/components/layout/nav";
import { Reveal } from "@/components/ui/reveal";
import { chart, hero, services, vision, worldOne, worldTwo } from "@/content/home";
import { projects } from "@/content/projects";
import { nav, talk } from "@/content/site";
import { runningTotals } from "@/lib/chart";

export default function Home() {
  return (
    <>
      <Nav items={nav} talk={talk} />
      <main id="main">
        <Film hero={hero} vision={vision} worldOne={worldOne} worldTwo={worldTwo} chart={{ ...chart, points: runningTotals(projects) }} />
        <section id="work" data-nav="light" className="min-h-[150svh] bg-forest text-white">
          <Reveal>{services.title}</Reveal>
        </section>
      </main>
    </>
  );
}
