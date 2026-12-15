/** http(s) links open in a new tab; everything else stays on the page. */
export type Action = { label: string; href: string };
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
