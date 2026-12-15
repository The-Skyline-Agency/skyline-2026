import { Film } from "@/components/film/film";
import { Footer } from "@/components/layout/footer";
import { Nav } from "@/components/layout/nav";
import { About } from "@/components/sections/about";
import { Approach } from "@/components/sections/approach";
import { CaseStudies } from "@/components/sections/case-studies";
import { Collage } from "@/components/sections/collage";
import { MoreWork } from "@/components/sections/more-work";
import { Services } from "@/components/sections/services";
import { about, approach, caseStudies, chart, cta, hero, moreWork, services, solves, vision, worldOne, worldTwo } from "@/content/home";
import { caseStudyProjects, moreWorkProjects, projects } from "@/content/projects";
import { backToTop, contact, footerColumns, legal, nav, talk } from "@/content/site";
import { runningTotals } from "@/lib/chart";

const totals = { ...chart, points: runningTotals(projects) };
const collageProjects = ["airly", "barker-wellness", "dymatize", "think-apollo"].map((slug) => projects.find((project) => project.slug === slug)!);

export default function Home() {
  return (
    <>
      <Nav items={nav} talk={talk} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Film hero={hero} vision={vision} worldOne={worldOne} worldTwo={worldTwo} chart={totals} />
        <Services id="services" {...services} />
        <Approach {...approach} chart={totals} />
        <Collage id="solves" {...solves} projects={collageProjects} macros={["/media/macro-board.webp", "/media/macro-gills.webp"]} />
        <About id="about" {...about} />
        <CaseStudies id="work" {...caseStudies} projects={caseStudyProjects} />
        <MoreWork id="more-work" {...moreWork} projects={moreWorkProjects} />
      </main>
      <Footer id="contact" cta={cta} address={contact.address} columns={footerColumns} legal={legal} top={backToTop} />
    </>
  );
}
