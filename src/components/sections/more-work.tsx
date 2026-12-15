import { ProjectCard } from "@/components/ui/project-card";
import { Reveal } from "@/components/ui/reveal";
import { Tag } from "@/components/ui/tag";
import type { Project } from "@/content/types";

type Props = { id: string; tag: string; title: string; projects: Project[] };

export function MoreWork({ id, tag, title, projects }: Props) {
  return (
    <section id={id} data-nav="dark" className="bg-paper px-page pb-24 md:pb-32">
      <Reveal className="flex flex-col items-start gap-6">
        <Tag>{tag}</Tag>
        <h2 className="text-section">{title}</h2>
      </Reveal>
      <ul className="mt-10 grid gap-3 md:mt-14 md:grid-cols-3">
        {projects.map((project, i) => (
          <Reveal key={project.slug} as="li" kind="panel" delay={i * 0.1}>
            <ProjectCard project={project} layout="stacked" />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
