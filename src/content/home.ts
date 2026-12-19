import { talk } from "./site.ts";
import type { Post } from "./types.ts";

// Each figure appears once on the page. From the Skyline company deck (heyzine PDF, 2026): 10+ years (p3), 3X (p10) and the four industries (p10).
// Placeholders to confirm with the team before launch: +99% engagement, 250+ launched, 12 states, 90% returning clients, 2M+ reached, 50M+ impressions, 10K+ assets, and "100+ clients" with its yearly counts.
const years = { figure: "10+", label: "years launching brands" };
const revenue = { figure: "3X", label: "revenue in one year for a lifestyle rebrand" };

export const hero = {
  title: "Strategy and Design, Built for Liftoff",
  lead: "A creative agency in the Design District of Dallas, Texas, where creativity meets strategy. Branding, websites and digital advertising, launched by one crew.",
  cue: "Scroll for liftoff",
  action: talk,
  /** Labels for the squares that scan the hero object: the first two carry a readout beside them, the third a chip only. */
  trackers: [
    { chip: "Data Signals", readout: ["Brand awareness", "+99% engagement"] },
    { chip: "Trajectory", readout: ["Flight path", "Startup to market leader"] },
    { chip: "AI Insights" },
  ],
};

export const vision = {
  tag: "Our mission",
  title: "From First Spark to a Brand in Full Orbit",
  /** One line each on wide screens */
  text: ["We do more than create campaigns.", "We build brands that inspire, engage and endure"],
};

export const worldOne = {
  label: ["Mission control", "All systems go"],
  title: "We launch brands and keep them in orbit",
  text: "Industry veterans and the cultural insight of a younger generation, helping startups take on established players and guiding major brands into new markets",
  // x and y are percentages of the stage, for wide screens and for phones.
  hotspots: [
    { ...years, x: 63, y: 30, phoneX: 8, phoneY: 52 },
    { figure: "250+", label: "brands, sites and campaigns launched", x: 78, y: 44, phoneX: 46, phoneY: 61 },
    { figure: "12", label: "states with clients on board", x: 56, y: 60, phoneX: 12, phoneY: 71 },
    { figure: "90%", label: "of clients stay for a second mission", x: 72, y: 74, phoneX: 34, phoneY: 81 },
  ],
};

/** Clients served, running total by year. Placeholder figures until the team confirms them. */
export const chart = {
  title: "Clients served",
  label: "Since 2017",
  figure: "100+",
  points: [
    { year: 2017, total: 12 },
    { year: 2019, total: 34 },
    { year: 2021, total: 61 },
    { year: 2023, total: 88 },
    { year: 2026, total: 106 },
  ],
};

export const worldTwo = {
  title: "Everything a Brand Needs to Reach Orbit",
  /** The card beside the services: one bar per service in the list. The shares are placeholders until the team confirms them. */
  mix: {
    title: "What we launch",
    label: "Projects by service",
    figure: "5 services",
    parts: [
      { name: "Web", share: 32 },
      { name: "Branding", share: 24 },
      { name: "Ads", share: 20 },
      { name: "Media", share: 14 },
      { name: "PR", share: 10 },
    ],
  },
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
      text: "SEO and online reputation management: algorithm know-how, authentic stories, monitoring and fast crisis response.",
    },
    { title: "Performance marketing", text: "Social, search and paid campaigns run on data and tuned while they fly." },
    { title: "Media production", text: "Photography, video, 3D, motion and packaging for social, web and print." },
  ],
};

export const services = {
  tag: "What we do",
  title: "Two Ways to Fly With Us",
  cards: [
    {
      id: "launch",
      label: "Launch a brand",
      title: "New Brands, From Countdown to Liftoff",
      href: "#capabilities",
      picture: { src: "/media/shuttle.webp", alt: "" },
    },
    {
      id: "grow",
      label: "Elevate a brand",
      title: "Established Brands, Ready for a Higher Orbit",
      href: "#capabilities",
      picture: { src: "/media/earth.webp", alt: "" },
    },
  ],
};

export const approach = {
  steps: [
    {
      id: "approach",
      tags: ["Flight plan"],
      title: "Charted by Strategy. Shaped by Design. Built for Orbit",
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
      title: "We Treat Your Budget Like Rocket Fuel",
      text: "Nothing burned for show. Every stage is clear, collaborative and measured by results",
    },
  ],
  /** The readout cards beside the growth step. Deck figures only, see the note at the top. */
  telemetry: {
    heading: "Telemetry",
    footer: { label: "How we work", figure: "Retainer or project" },
    stat: { title: "Growth in one year", label: "Revenue after relaunch", figure: revenue.figure, bars: [100, 300] },
    note: "Success measured by our clients' growth",
  },
};

export const solves = {
  tag: "Skyline solves",
  title: "The Hardest Part of Any Launch: Being Remembered",
  text: "Great products drift past unnoticed every day. We don't follow trends, we create them, so yours is the one people remember.",
  stats: [
    { figure: "2M+", label: "people reached by client campaigns" },
    { figure: "50M+", label: "ad impressions served for clients" },
    { figure: "10K+", label: "design assets shipped" },
  ],
};

export const about = {
  title: "We're Not Just an Ad Agency. We're Mission Control for Your Brand.",
  points: [
    "Digital prowess across technology, design and performance marketing",
    "Industry veterans and younger creatives, side by side on every brief",
    "Clear, collaborative and accountable at every stage of the work",
    "Built for what comes next: AI-driven creative tools and data analysis in every launch",
  ],
};

export const caseStudies = {
  tag: "Case studies",
  title: "Missions we've flown: brands that found their look, lifted off and kept climbing.",
};

/** Stand-in posts until the blog exists: the titles, dates and texts are placeholders. */
export const news: { tag: string; title: string; posts: Post[] } = {
  tag: "News",
  title: "Transmissions From Mission Control",
  posts: [
    {
      slug: "fast-sites-win",
      topic: "Web development",
      date: "2026-12-02",
      title: "Fast Sites Win: Building for Core Web Vitals From Day One",
      text: "Speed is a design decision. We set a weight budget before the first mockup and test every page on a mid-range phone before it ships.",
      picture: { src: "/news/dev-desk.jpg", alt: "A developer in headphones working across two monitors in a room lit by LED strips", width: 1200, height: 900 },
    },
    {
      slug: "system-before-logo",
      topic: "Brand design",
      date: "2026-11-18",
      title: "Why Your Brand Needs a System Before It Needs a Logo",
      text: "A logo is one decision. A system is the thousand that follow it: type, colour, spacing, voice. We start there, so the mark has somewhere to live.",
      picture: { src: "/news/design-desk.jpg", alt: "A wooden hand model under a yellow desk lamp, in front of geometric posters on a pegboard", width: 1200, height: 900 },
    },
    {
      slug: "ai-at-the-agency",
      topic: "AI technology",
      date: "2026-10-27",
      title: "What AI Changed at Our Agency, and What It Didn't",
      text: "Image models cut a week of moodboards to an afternoon. They did not replace the brief, the taste, or the person who says no. Here is how we use them.",
      picture: { src: "/news/ai-hands.jpg", alt: "A robot hand and a human hand reaching toward a glowing AI symbol", width: 1200, height: 900 },
    },
  ],
};

export const cta = {
  title: "Ready for Liftoff? Tell Us Where You Want to Go",
  text: "Building the future of creativity, one brand at a time.",
  action: talk,
};
