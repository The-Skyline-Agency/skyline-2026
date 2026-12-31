import type { Action, Picture } from "./types.ts";

export type Product = {
  slug: string;
  name: string;
  title: string;
  text: string;
  logo: Picture;
  /** Left out where a live demo stands in its place (product.tsx). */
  picture?: Picture;
  /** The same picture without motion, where `picture` is animated. An SVG cannot see the reduced motion setting from inside an img. */
  still?: string;
  features: { title: string; text: string }[];
  action: Action;
};

export const productsPage = {
  tag: "Our products",
  title: "Apps We Built and Fly Ourselves",
  text: "We don't only build for clients. These are our own products, made for online stores.",
  next: { label: "Scroll down to the products", href: "#reviewproof" },
};

/** Copy and pictures come from each product's own site and help pages, read on 2026-12-30. */
export const products: Product[] = [
  {
    slug: "reviewproof",
    name: "reviewproof",
    title: "Reviews that prove the purchase",
    text: "A review app for Shopify, WooCommerce, and telehealth stores. It emails customers after their order ships, and only real buyers can leave a review.",
    logo: { src: "/products/reviewproof-logo.svg", alt: "reviewproof", width: 582, height: 114 },
    features: [
      { title: "One tap, right in the inbox", text: "Customers rate inside the email, with no login and no extra page." },
      { title: "Moderation on autopilot", text: "Set the rules once per store. The rest waits in your queue." },
      { title: "Stars anywhere", text: "One line of code shows the rating on any page, with the schema Google needs to show stars." },
    ],
    action: { label: "Visit reviewproof", href: "https://www.reviewproof.io" },
  },
  {
    slug: "repoply",
    name: "Repoply",
    title: "Subscribe and save, made simple",
    text: "An easy to use, user friendly subscribe and save app built on Shopify.",
    logo: { src: "/products/repoply-logo.svg", alt: "Repoply", width: 330, height: 77 },
    picture: { src: "/products/repoply.svg", alt: "Illustration of a person in headphones with a coffee, pointing up at a light bulb from behind a laptop", width: 626, height: 510 },
    still: "/products/repoply-still.svg",
    features: [
      { title: "Plans that fit the product", text: "Weekly, monthly or quarterly billing, with percentage or fixed discounts." },
      { title: "Right on the product page", text: "A subscription block that sits in your theme and follows its colors." },
      { title: "Managed from the account", text: "Subscribers find their subscriptions in their own store account." },
    ],
    action: { label: "Visit Repoply", href: "https://repoply.com" },
  },
];

/** The made-up store and reviews that reviewproof.io shows in its hero. The newest review comes first, then the list wraps around. */
export const reviewDemo = {
  label: "Animated demo: new reviews fly in, get a verified buyer stamp, and land at the top of a store's review list, rated 4.8",
  store: "northfield.supply",
  product: "Trail Runner 2",
  logo: "/products/review-store.webp",
  count: 1284,
  shares: [86, 9, 3, 1, 1],
  reviews: [
    { name: "Maya R.", order: "#4821", rating: 5, text: "Grip held up on wet rock all weekend. Lighter than my last pair.", image: "/products/review-maya.webp" },
    { name: "Dev P.", order: "#4822", rating: 5, text: "True to size and broke in after one run. Ordering a second pair." },
    { name: "Hana K.", order: "#4825", rating: 4, text: "Super comfortable. Laces are a little long but easy to tuck.", image: "/products/review-hana.webp" },
    { name: "Luis M.", order: "#4829", rating: 5, text: "Showed up two days early. Cushion is perfect for long mileage.", image: "/products/review-luis.webp", duration: "0:14" },
    { name: "Sam O.", order: "#4831", rating: 5, text: "Finally a trail shoe that does not rub my heel. Love them." },
  ],
};
