import { Reveal } from "@/components/ui/reveal";
import { hero, vision } from "@/content/home";

export default function Home() {
  return (
    <main className="bg-forest px-page pt-[100px] text-white">
      <h1 className="text-display min-h-svh max-w-[12ch]">{hero.title}</h1>
      <Reveal className="pb-40">{vision.title}</Reveal>
    </main>
  );
}
