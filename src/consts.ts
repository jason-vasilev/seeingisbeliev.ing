// Facts about the site and its owner that more than one page needs.

export const SITE = {
  // Set to true at launch. It opens robots.txt to crawlers and makes the
  // Lighthouse check require that pages can be crawled.
  launched: false,
  // GoatCounter counts page views, without cookies. This address is public:
  // every page names it. The Content Security Policy in astro.config.mjs
  // lets pages send counts to its origin and to no other.
  counter: "https://seeingisbelieving.goatcounter.com/count",

  name: "Seeing is Believing",
  domain: "seeingisbeliev.ing",
  motto: "Seeing is believing.",
  description:
    "Portfolio and blog of Jason Vasilev, a senior web developer in Copenhagen who works on answer engine optimisation, performance and accessibility.",
  locale: "en",
} as const;

export const PERSON = {
  name: "Jason Vasilev",
  // The name on official records and on LinkedIn.
  alternateName: "Yasen Vasilev",
  role: "Senior Web Developer",
  employer: { name: "Famly", url: "https://www.famly.co/" },
  location: "Copenhagen, Denmark",
  // Placeholder: the owner will supply the real address. See TODO.md.
  email: "hello@example.com",
  // Placeholder: replace with your own introduction.
  intro:
    "I am Jason Vasilev, a senior web developer in Copenhagen with more than 13 years of front-end work behind me. I build fast, accessible websites and make them easy for search engines and AI assistants to read and quote.",
  expertise: [
    "Answer engine optimisation",
    "Technical SEO",
    "Web performance",
    "Web accessibility",
    "Astro",
    "Webflow",
    "Structured data",
    "Front-end development",
  ],
} as const;

export const NAVIGATION = [
  { href: "/projects/", label: "Projects" },
  { href: "/blog/", label: "Blog" },
  { href: "/about/", label: "About" },
] as const;

export type IconName = "email" | "linkedin" | "github" | "x" | "rss" | "arrow";

interface ContactLink {
  label: string;
  /** What a screen reader hears, and what the link shows on hover. */
  handle: string;
  href: string;
  icon: IconName;
  /** True for profiles that belong to the owner; these go into the schema. */
  profile: boolean;
}

export const CONTACT_LINKS: readonly ContactLink[] = [
  {
    label: "Email",
    handle: PERSON.email,
    href: `mailto:${PERSON.email}`,
    icon: "email",
    profile: false,
  },
  {
    label: "LinkedIn",
    handle: "in/menian",
    href: "https://www.linkedin.com/in/menian/",
    icon: "linkedin",
    profile: true,
  },
  {
    label: "GitHub",
    handle: "jason-vasilev",
    href: "https://github.com/jason-vasilev",
    icon: "github",
    profile: true,
  },
  {
    label: "X",
    handle: "@JasonVasilev",
    href: "https://x.com/JasonVasilev",
    icon: "x",
    profile: true,
  },
  { label: "RSS", handle: "Blog feed", href: "/rss.xml", icon: "rss", profile: false },
];
