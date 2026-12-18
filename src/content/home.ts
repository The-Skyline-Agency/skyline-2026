import { talk } from "./site.ts";
import type { Post } from "./types.ts";

// "10+ years", "3X" and "45%" come from the Skyline company deck (heyzine PDF, 2026). "30+" comes from the capabilities decks: confirm before launch.
// If a figure falls, its slot shows a service name instead.
const roster = { figure: "30+", label: "brands on our roster" };
const years = { figure: "10+", label: "years launching brands" };
const revenue = { figure: "3X", label: "revenue in one year for a lifestyle rebrand" };
const engagement = { figure: "45%", label: "more engagement for a national consumer campaign" };

export const hero = {
  title: "Where Strategy and Design Grow Together",
  lead: "A creative agency in the Design District of Dallas, Texas, where creativity meets strategy. Branding, websites and digital advertising, built by one team.",
  cue: "Scroll to discover",
  action: talk,
  /** Labels for the squares that scan the hero object: the first two carry a readout beside them, the third a chip only. */
  trackers: [
    { chip: "Data Signals", readout: ["Brand awareness", `+${engagement.figure} engagement`] },
    { chip: "Trajectory", readout: ["Revenue growth", `${revenue.figure} in one year`] },
    { chip: "AI Insights" },
  ],
};

export const vision = {
  tag: "Our vision",
  title: "From First Idea to a Brand in Full Bloom",
  text: "We do more than create campaigns. We build brands that inspire, engage and endure",
};

export const worldOne = {
  label: ["Creative agency", "Design District, Dallas"],
  title: "We launch brands and help them grow",
  text: "Industry veterans and the cultural insight of a younger generation. Over a decade of launching and scaling national and global brands, and helping startups take on established players",
  // x and y are percentages of the stage, for wide screens and for phones.
  hotspots: [
    { ...roster, x: 63, y: 30, phoneX: 8, phoneY: 52 },
    { ...years, x: 78, y: 44, phoneX: 46, phoneY: 61 },
    { ...engagement, x: 56, y: 60, phoneX: 12, phoneY: 71 },
    { ...revenue, x: 72, y: 74, phoneX: 34, phoneY: 81 },
  ],
};

export const chart = { title: "Selected case studies", label: "Total" };

export const worldTwo = {
  title: "Everything a Brand Needs to Take Root",
  services: [
    {
      title: "Branding",
      text: "We launch new brands and revive existing ones, so yours does more than stand out in a crowded market: it leads.",
    },
    {
      title: "Web development",
      text: "From simple static sites to e-commerce platforms and custom web apps, on WordPress, Shopify, React and Vue, tested for usability before launch.",
    },
    {
      title: "PR and reputation",
      text: "Over a decade of SEO and online reputation management: algorithm know-how, authentic stories, monitoring and fast crisis response.",
    },
    { title: "Performance marketing", text: "Social, search and paid campaigns run on data, measured by our clients' growth." },
    { title: "Media production", text: "Photography, video, 3D, motion and packaging for social, web and print." },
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
      picture: { src: "/media/rocket.webp", alt: "" },
    },
    {
      id: "grow",
      label: "Grow a brand",
      title: "Established Brands, Ready for a New Season",
      href: "#capabilities",
      picture: { src: "/media/earth.webp", alt: "" },
    },
  ],
};

export const approach = {
  steps: [
    {
      id: "approach",
      tags: ["Our approach"],
      title: "Rooted in Strategy. Shaped by Design. Built to Grow",
      text: "We find the potential in every company and bring it to life with intentional strategy, trendsetting creative and data-driven execution",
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
    {
      id: "approach-stewards",
      tags: ["Transparency", "Accountability"],
      title: "Good Stewards of Your Dollar",
      text: "Every stage is clear, collaborative and built around results",
    },
  ],
  roster: { label: "Roster", figure: "30+ brands" },
  pill: "One team",
};

export const solves = {
  tag: "Skyline solves",
  title: "The Hardest Part of Growth: Being Remembered",
  text: "Great products get ignored every day. We don't follow trends, we create them, so yours is the one people remember.",
  stats: [roster, years, { figure: "6", label: "selected case studies" }],
};

export const about = {
  title: "We're Not Just an Ad Agency. We're a Full-Service Growth Facility.",
  points: [
    "Digital prowess across technology, design and performance marketing",
    "Industry veterans and younger creatives, with over a decade of launches behind them",
    "Clear, collaborative and accountable at every stage of the work",
    "We measure success by our clients' growth: lifestyle, food and drink, wellness and tech"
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
  text: "Building the future of creativity, one brand at a time.",
  action: talk,
};
