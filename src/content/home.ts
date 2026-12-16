import { talk } from "./site.ts";
import type { Post } from "./types.ts";

// confirm before launch: "30+", "10+ years" and "3X" below come from the capabilities decks.
// If a figure falls, its slot shows a service name instead.
const roster = { figure: "30+", label: "brands on our roster" };
const years = { figure: "10+", label: "years launching brands" };
const revenue = { figure: "3X", label: "revenue in one year for a lifestyle rebrand" };

export const hero = {
  title: "Where Strategy and Design Grow Together",
  lead: "A full-service agency in Dallas, TX. Strategy, branding, websites and media production, grown by one team.",
  cue: "Scroll to discover",
  action: talk,
  /** Labels for the squares that scan the hero object: the first two carry a readout beside them, the third a chip only. */
  trackers: [
    { chip: "Specimen 01", readout: ["Dallas, TX", "32.7767 N, 96.7970 W"] },
    { chip: "Strategy", readout: ["Research, positioning,", "naming, voice"] },
    { chip: "Specimen 02" },
  ],
};

export const vision = {
  tag: "Our vision",
  title: "From First Idea to a Brand in Full Bloom",
  text: "One team for the whole life of a brand",
};

export const worldOne = {
  label: ["Full-service agency", "Dallas, Texas"],
  title: "We launch brands and help them grow",
  text: "Industry veterans and sharp new minds, working for national names, global players and startups that need to punch above their weight",
  // x and y are percentages of the stage, for wide screens and for phones.
  hotspots: [
    { ...roster, x: 63, y: 30, phoneX: 8, phoneY: 52 },
    { ...years, x: 78, y: 44, phoneX: 46, phoneY: 61 },
    { figure: "7", label: "services, one team", x: 56, y: 60, phoneX: 12, phoneY: 71 },
    { ...revenue, x: 72, y: 74, phoneX: 34, phoneY: 81 },
  ],
};

export const chart = { title: "Selected case studies", label: "Total" };

export const worldTwo = {
  title: "Everything a Brand Needs to Take Root",
  services: [
    {
      title: "Strategy and SEO",
      text: "We dig into your audience, your market and the numbers that matter, then plan the route from first idea to growth.",
    },
    { title: "Branding", text: "Name, positioning, visual identity and how it all shows up online." },
    { title: "UX and web development", text: "Clear interfaces and fast websites, designed and built by one team." },
    { title: "Digital marketing", text: "Social, content, email and paid campaigns that reach the right people." },
    { title: "Media production", text: "Photo, video and 3D for social, web and ads." },
  ],
};

export const services = {
  tag: "What we do",
  title: "Two Ways to Grow With Us",
  cards: [
    {
      id: "launch",
      label: "Launch a brand",
      title: "New Brands, Built From the Ground Up",
      href: "#capabilities",
      picture: { src: "/media/leaf.webp", alt: "" },
    },
    {
      id: "grow",
      label: "Grow a brand",
      title: "Established Brands, Ready for a New Season",
      href: "#capabilities",
      picture: { src: "/media/fields.webp", alt: "" },
    },
  ],
};

export const approach = {
  steps: [
    {
      id: "approach",
      tags: ["Our approach"],
      title: "Rooted in Strategy. Shaped by Design. Built to Grow",
      text: "One team from the first workshop to the campaign that scales it",
    },
    {
      id: "approach-design",
      tags: ["Design"],
      title: "We design identities and websites people remember, then build them to last",
      action: { label: "See the work", href: "#work" },
      labels: ["Branding", "User experience", "Web development"],
    },
    {
      id: "approach-growth",
      tags: ["Growth"],
      title: "Strategy, search, social and media production that turn attention into customers",
      action: talk,
    },
    { id: "approach-stewards", tags: ["No bloat", "No guesswork"], title: "Good Stewards of Your Dollar" },
  ],
  roster: { label: "Roster", figure: "30+ brands" },
  pill: "One team",
};

export const solves = {
  tag: "Skyline solves",
  title: "The Hardest Part of Growth: Being Remembered",
  text: "Great products get ignored every day. We give yours a look, a voice and a place people come back to.",
  stats: [roster, years, { figure: "6", label: "selected case studies" }],
};

export const about = {
  title: "We're Not Just an Ad Agency. We're a Full-Service Growth Facility.",
  points: [
    "Strategy, brand, web, marketing and media production in one team",
    "Industry veterans and sharp new minds, with over ten years of launches behind them",
    "A tight crew that moves fast, thinks with you and says it straight",
    "Work for national names, global players and startups alike",
  ],
};

export const caseStudies = {
  tag: "Case studies",
  title: "See how we've helped brands find their look, launch and keep growing.",
};

/** Stand-in posts until the blog exists: the titles, dates and texts are placeholders. */
export const news: { tag: string; title: string; posts: Post[] } = {
  tag: "News",
  title: "Notes From the Growth Facility",
  posts: [
    {
      slug: "system-before-logo",
      topic: "Design",
      date: "2026-12-02",
      title: "Why Your Brand Needs a System Before It Needs a Logo",
      text: "A logo is one decision. A system is the thousand that follow it: type, colour, spacing, voice. We start there, so the mark has somewhere to live.",
      picture: { src: "/news/design.jpg", alt: "A glass jellyfish with a glowing core and a fern inside, on black", width: 1200, height: 900 },
    },
    {
      slug: "ai-in-the-studio",
      topic: "AI",
      date: "2026-11-18",
      title: "What AI Changed in Our Studio, and What It Didn't",
      text: "Image models cut a week of moodboards to an afternoon. They did not replace the brief, the taste, or the person who says no. Here is how we use them.",
      picture: { src: "/news/ai.jpg", alt: "Layers of iridescent glass with neon edges around a glowing core", width: 1200, height: 900 },
    },
    {
      slug: "fast-sites-win",
      topic: "Development",
      date: "2026-10-27",
      title: "Fast Sites Win: Building for Core Web Vitals From Day One",
      text: "Speed is a design decision. We set a weight budget before the first mockup and test every page on a mid-range phone before it ships.",
      picture: { src: "/news/development.jpg", alt: "A fern valley at dusk with glowing glass flowers", width: 1200, height: 900 },
    },
  ],
};

export const cta = {
  title: "Turn Your Brand Into Something That Grows",
  text: "Tell us where you want to go. We'll help you get there.",
  action: talk,
};
