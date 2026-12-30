export const SITE = {
  // Set to true at launch. It opens robots.txt to crawlers and makes the
  // Lighthouse check require that pages can be crawled.
  launched: false,
  // GoatCounter counts page views, without cookies. This address is public:
  // every page names it. The Content Security Policy in astro.config.mjs
  // lets pages send counts to its origin and to no other.
  counter: "https://seeingisbelieving.goatcounter.com/count",
  name: "seeingisbeliev.ing",
  author: "Jason Vasilev",
  description: "Portfolio and tech blog of Yasen (Jason) Vasilev.",
  // Placeholder: replace with your own introduction.
  intro:
    "I am a developer. This is where I show what I build and write about how it works.",
  github: "https://github.com/jason-vasilev",
};
