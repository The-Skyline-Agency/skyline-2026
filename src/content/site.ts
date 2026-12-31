import type { Action, NavItem } from "./types.ts";

export const contact = {
  email: "accounts@theskylineagency.com",
  phone: "+1 972 861 0416",
  phoneHref: "tel:+19728610416",
  address: ["1529 Dragon St", "Dallas, TX 75207"],
};

export const talk: Action = { label: "Let's talk", href: `mailto:${contact.email}`, lead: true };

export const nav: NavItem[] = [
  {
    label: "Services",
    href: "#services",
    children: [
      { label: "Launch a brand", href: "#launch" },
      { label: "Elevate a brand", href: "#grow" },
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
  {
    label: "About",
    href: "#about",
    children: [
      { label: "Who we are", href: "#about" },
      { label: "Our products", href: "/products" },
    ],
  },
  {
    label: "Work",
    href: "#work",
    children: [
      { label: "Case studies", href: "#work" },
      { label: "News", href: "#news" },
    ],
  },
];

export const legal = "2026 The Skyline Agency LLC";

const [services, approach, about, work] = nav;

export const footerColumns: { title: string; links: Action[] }[] = [
  { title: "Skyline", links: [...about.children!, talk] },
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
];

/** A homepage link as other pages need it: a bare #anchor has nothing to land on there. */
export const toHome = <T extends NavItem>(item: T): T => ({
  ...item,
  href: item.href.startsWith("#") ? `/${item.href}` : item.href,
  ...(item.children && { children: item.children.map(toHome) }),
});

export const backToTop: Action = { label: "Back to top", href: "#main" };
