import type { Project } from "./types.ts";

/** The first three are the case study slider, the rest the More work grid. */
export const projects: Project[] = [
  {
    slug: "airly",
    name: "Airly",
    title: "Climate Friendly Snacking, Made Fun",
    line: "3D, photography, social, website",
    year: 2021,
    href: "https://airlyfoods.com",
    picture: {
      src: "/work/airly.jpg",
      alt: "Boxes of Airly oat clusters with chocolate and cheddar crackers spread on a blue table",
      width: 2048,
      height: 2048,
    },
  },
  {
    slug: "barker-wellness",
    name: "Barker Wellness",
    title: "A Clean Home for Vegan Wellness",
    line: "3D, website",
    year: 2023,
    href: "https://barkerwellness.com",
    picture: {
      src: "/work/barker-wellness.jpg",
      alt: "Tattooed drummer in a black beanie and T-shirt sitting at a drum kit",
      width: 2048,
      height: 1151,
    },
  },
  {
    slug: "dymatize",
    name: "Dymatize",
    title: "Over Five Years of World Class Nutrition",
    line: "3D, advertising, photography, social, video, website",
    year: 2017,
    picture: {
      src: "/work/dymatize.jpg",
      alt: "Athlete lifting a dumbbell in low blue light",
      width: 2048,
      height: 2048,
    },
  },
  {
    slug: "think-apollo",
    name: "Think Apollo",
    title: "Higher than you've ever been",
    line: "3D, photography, social, website",
    year: 2020,
    href: "https://thinkapollo.com",
    picture: {
      src: "/work/think-apollo.jpg",
      alt: "Two hands pouring yellow gummies from a small jar against a dark background",
      width: 1645,
      height: 2048,
    },
  },
  {
    slug: "sophie-brussaux",
    name: "Sophie Brussaux",
    title: "Impactful art for social change",
    line: "Website",
    year: 2021,
    href: "https://www.sophiebrussaux.com",
    picture: {
      src: "/work/sophie-brussaux.jpg",
      alt: "Artist in an orange dress sitting in front of her large colorful paintings",
      width: 2048,
      height: 2048,
    },
  },
  {
    slug: "andrew-callaghan",
    name: "Andrew Callaghan",
    title: "Digital journalism experience",
    line: "Video, website",
    year: 2023,
    href: "https://www.andrew-callaghan.com",
    picture: {
      src: "/work/andrew-callaghan.jpg",
      alt: "Young man in a cap and tan jacket collaged onto a cartoon city with a smiling flower",
      width: 2048,
      height: 2048,
    },
  },
];

export const caseStudyProjects = projects.slice(0, 3);
export const moreWorkProjects = projects.slice(3);
