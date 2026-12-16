import Image from "next/image";
import { Reveal } from "@/components/ui/reveal";
import { Tag } from "@/components/ui/tag";
import type { Post } from "@/content/types";

type Props = { id: string; tag: string; title: string; posts: Post[] };

const day = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Three latest posts. They are stand-ins until the blog exists, so they are articles, not links. */
export function News({ id, tag, title, posts }: Props) {
  return (
    <section id={id} data-nav="dark" className="bg-paper px-page pb-24 md:pb-32">
      <Reveal className="flex flex-col items-start gap-6">
        <Tag>{tag}</Tag>
        <h2 className="text-section">{title}</h2>
      </Reveal>
      <ul className="mt-10 grid gap-3 md:mt-14 md:grid-cols-3">
        {posts.map((post, i) => (
          <Reveal key={post.slug} as="li" kind="panel" delay={i * 0.1}>
            <article className="flex h-full flex-col overflow-hidden rounded-[16px] bg-white text-forest">
              <div className="relative aspect-[4/3]">
                <Image src={post.picture.src} alt={post.picture.alt} fill sizes="(min-width: 1000px) 33vw, 100vw" className="object-cover" />
              </div>
              <div className="flex grow flex-col gap-10 p-5">
                <p className="text-label flex items-center justify-between gap-4">
                  <span className="rounded-[4px] bg-lime px-2 py-1.5">{post.topic}</span>
                  <time dateTime={post.date}>{day.format(new Date(post.date))}</time>
                </p>
                <div className="mt-auto">
                  <h3 className="text-card">{post.title}</h3>
                  <p className="mt-4 border-t border-forest/15 pt-4 leading-snug text-forest/75">{post.text}</p>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
