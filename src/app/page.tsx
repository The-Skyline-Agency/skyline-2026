import { Film } from "@/components/film/film";
import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { About } from "@/components/sections/about";
import { Approach } from "@/components/sections/approach";
import { CaseStudies } from "@/components/sections/case-studies";
import { Clients } from "@/components/sections/clients";
import { Collage } from "@/components/sections/collage";
import { News } from "@/components/sections/news";
import { Services } from "@/components/sections/services";
import { about, approach, caseStudies, chart, clients, cta, hero, news, services, solves, vision, worldOne, worldTwo } from "@/content/home";
import { clientLogos } from "@/content/clients";
import { caseStudyProjects, projects } from "@/content/projects";
import { backToTop, contact, footerColumns, legal, nav, talk } from "@/content/site";

const collageLoops: Record<string, { src: string; poster: string }> = { dymatize: { src: "/media/dymatize-loop.mp4", poster: "/media/dymatize-loop.webp" } };
const collageProjects = ["airly", "barker-wellness", "dymatize", "think-apollo"].map((slug) => ({ ...projects.find((project) => project.slug === slug)!, video: collageLoops[slug] }));

export default function Home() {
  return (
    <>
      <Nav items={nav} talk={talk} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Film hero={hero} vision={vision} worldOne={worldOne} worldTwo={worldTwo} />
        <Services id="services" {...services} />
        <Approach {...approach} chart={chart} />
        <Collage id="solves" {...solves} projects={collageProjects} macros={[{ src: "/media/orbit-loop.webp", video: "/media/orbit-loop.mp4" }, { src: "/media/astronauts.webp", video: "/media/astronauts.mp4" }]} />
        <About id="about" {...about} />
        <CaseStudies id="work" {...caseStudies} projects={caseStudyProjects} />
        <News id="news" {...news} />
        <Clients id="clients" {...clients} logos={clientLogos} />
      </main>
      <Footer id="contact" cta={cta} address={contact.address} columns={footerColumns} legal={legal} top={backToTop} />
    </>
  );
}
