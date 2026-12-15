import type { Action, NavItem } from "./types.ts";

export const contact = {
  email: "accounts@theskylineagency.com",
  phone: "+1 972 861 0416",
  phoneHref: "tel:+19728610416",
  address: ["1529 Dragon St", "Dallas, TX 75207"],
};

export const talk: Action = { label: "Let's talk", href: `mailto:${contact.email}` };

export const nav: NavItem[] = [
  {
    label: "Services",
    href: "#services",
    children: [
      { label: "Launch a brand", href: "#launch" },
      { label: "Grow a brand", href: "#grow" },
    ],
  },
  {
    label: "Approach",
    href: "#approach",
    children: [
      { label: "Design", href: "#approach-design" },
      { label: "Growth", href: "#approach-growth" },
    ],
  },
  { label: "About", href: "#about" },
  {
    label: "Work",
    href: "#work",
    children: [
      { label: "Case studies", href: "#work" },
      { label: "More work", href: "#more-work" },
    ],
  },
];

export const socials: Action[] = [
  { label: "Instagram", href: "https://instagram.com/skylineagency/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/the-skyline-agency/" },
  { label: "Behance", href: "https://www.behance.net/theskylineagency" },
  { label: "Facebook", href: "https://facebook.com/theskylineagency/" },
  { label: "X", href: "https://twitter.com/Skyline_Agency" },
];

export const legal = "2026 The Skyline Agency LLC";

const [services, approach, about, work] = nav;

export const footerColumns: { title: string; links: Action[] }[] = [
  { title: "Skyline", links: [about, talk] },
  { title: "Services", links: services.children! },
  { title: "Approach", links: approach.children! },
  { title: "Work", links: work.children! },
  {
    title: "Contact",
    links: [
      { label: contact.email, href: `mailto:${contact.email}` },
      { label: contact.phone, href: contact.phoneHref },
    ],
  },
  { title: "Follow", links: socials },
];

export const backToTop: Action = { label: "Back to top", href: "#main" };
