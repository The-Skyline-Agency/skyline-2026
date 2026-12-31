/** http(s) links open in a new tab; everything else stays on the page. */
export type Action = { label: string; href: string; /** Opens the contact popup (lead-popup.tsx). The href is the way in without JavaScript. */ lead?: true };
export type NavItem = Action & { children?: Action[] };
export type Picture = { src: string; alt: string; width: number; height: number };
export type Project = {
  slug: string;
  name: string;
  title: string;
  line: string;
  year: number;
  picture: Picture;
  href?: string;
};
/** A news post. There is no blog yet: these are stand-ins, so they link nowhere. */
export type Post = { slug: string; topic: string; date: string; title: string; text: string; picture: Picture };
