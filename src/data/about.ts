// The facts on the About page. They come from the owner's LinkedIn profile.
// Edit them here; the page and its structured data both read this file.

export interface Role {
  title: string;
  /** ISO year-month, for example "2024-04". */
  start: string;
  /** Leave out for a current role. */
  end?: string;
}

export interface Job {
  employer: string;
  /** A later name of the same company, when it changed. */
  employerNote?: string;
  url?: string;
  location: string;
  roles: Role[];
  summary: string;
  highlights?: string[];
  clients?: string[];
  stack?: string[];
}

export const EXPERIENCE: Job[] = [
  {
    employer: "Famly",
    url: "https://www.famly.co/",
    location: "Copenhagen, Denmark",
    roles: [
      { title: "Senior Web Developer", start: "2025-12" },
      { title: "Web Developer", start: "2024-04", end: "2025-12" },
    ],
    summary:
      "I own the marketing website as a platform: infrastructure, content engineering, experiments, and technical SEO and AEO. I moved the site from Webflow to Astro with a headless CMS, working with AI coding agents.",
    highlights: [
      "Started and led asset optimisation that brought a fourfold yearly cost saving.",
      "Removed 20,000 lines of CSS and cut the main JavaScript bundle from 4.5 MB to 1.8 MB.",
      "Brought Semrush errors, warnings and notices down from 14,000 to 2,000.",
      "Completed a content migration to a multilingual setup, which raised organic search traffic.",
      "Turned a three-person onboarding workflow into a one-person workflow.",
    ],
    stack: ["Astro", "Webflow", "Semrush", "Claude", "Cursor"],
  },
  {
    employer: "Merkle Danmark",
    location: "Copenhagen, Denmark",
    roles: [{ title: "Web Stack Engineer", start: "2022-03", end: "2023-09" }],
    summary:
      "I worked on the self-service platform that Telia Denmark built with Merkle to reduce routine support calls. The team had eight developers and four designers and followed the SAFe framework. I refactored components, built new designs, improved WCAG conformance and fixed bugs.",
    clients: ["Telia Denmark"],
    stack: ["Vue", "Nuxt", "TypeScript", "Storybook", "Chromatic", "Jest", "Testing Library"],
  },
  {
    employer: "Vertic",
    location: "Copenhagen, Denmark",
    roles: [{ title: "Front-End Developer", start: "2019-07", end: "2022-03" }],
    summary:
      "I built corporate websites with atomic design principles and front-end best practice.",
    clients: [
      "Novo Nordisk",
      "Hyster-Yale",
      "Guerbet",
      "RepTrak",
      "Biogen",
      "Oxy",
      "Optimizely",
      "CSL Behring",
    ],
    stack: ["HTML", "CSS", "JavaScript"],
  },
  {
    employer: "Hello Great Works",
    employerNote: "now NoA Ignite",
    location: "Copenhagen, Denmark",
    roles: [{ title: "Front-End Developer", start: "2016-05", end: "2019-06" }],
    summary:
      "I was one of the first hires in the agency's new tech team. I built the company intranet and kept the company website up to date. For clients, I helped build the new Dinesen home page, a loan calculator and campaigns for Danske Bank, and a property valuation portal with Nine Consulting.",
    clients: ["Danske Bank", "Dinesen", "CSC (now DXC Technology)", "Lauritz.com", "Velux"],
    stack: ["HTML", "CSS", "JavaScript", "WordPress"],
  },
  {
    employer: "Vertic",
    location: "Copenhagen, Denmark",
    roles: [
      { title: "Front-End Developer", start: "2014-04", end: "2015-11" },
      { title: "Junior Front-End Developer", start: "2013-08", end: "2013-12" },
    ],
    summary:
      "I built web campaigns for international clients and many eDetailers, with the agency's own framework or with Adobe Experience Manager. The Vestas campaign A Race We Must Win drew more than 223,000 visits in 24 hours and won gold at the 2014 Media Internationalist Awards in New York.",
    clients: ["Microsoft", "Vestas", "DONG Energy (now Ørsted)"],
    stack: ["HTML", "SCSS", "JavaScript", "Angular", "Adobe Experience Manager"],
  },
  {
    employer: "Anthill Agency",
    location: "Copenhagen, Denmark",
    roles: [{ title: "Junior Front-End Developer", start: "2013-01", end: "2013-07" }],
    summary:
      "I worked on iPad projects, from text and layout corrections on short deadlines to advanced structures in HTML5, CSS3, XML and JavaScript.",
    stack: ["HTML", "SCSS", "JavaScript"],
  },
];

export interface Certification {
  name: string;
  issuer: string;
  /** ISO year-month. */
  issued: string;
  expires?: string;
  credentialId?: string;
  /** Only links that open without a login. */
  url?: string;
}

export const CERTIFICATIONS: Certification[] = [
  {
    name: "Practical A/B Testing",
    issuer: "LinkedIn Learning",
    issued: "2026-04",
    url: "https://www.linkedin.com/learning/certificates/50ce202b80a5db8e6b1cb9fa52ac072ec756882b081d9b1606b39d9565faab09",
  },
  {
    name: "Webflow Practitioner Certification",
    issuer: "Webflow",
    issued: "2025-11",
    expires: "2027-11",
    credentialId: "166715948",
    url: "https://www.credential.net/37428336-5767-441c-a65a-2b391f2b6a49",
  },
  {
    name: "Optimize for Mobile: The CRAFT of Mobile SEO",
    issuer: "Semrush",
    issued: "2024-12",
    expires: "2025-12",
    credentialId: "867493ca11",
    url: "https://static.semrush.com/academy/certificates/867493ca11/yasen-vasilev_15.pdf",
  },
  {
    name: "Navigating On-Page and Technical SEO: A Semrush Deep Dive",
    issuer: "Semrush",
    issued: "2024-12",
    expires: "2025-12",
    credentialId: "5cb7a719b3",
    url: "https://static.semrush.com/academy/certificates/5cb7a719b3/yasen-vasilev_1.pdf",
  },
  {
    name: "Semrush SEO Crash Course with Brian Dean",
    issuer: "Semrush",
    issued: "2024-12",
    expires: "2025-12",
    credentialId: "a4151b42e7",
    url: "https://static.semrush.com/academy/certificates/a4151b42e7/yasen-vasilev_2.pdf",
  },
  { name: "Webflow 101", issuer: "Webflow", issued: "2024-02", expires: "2025-02" },
  { name: "Accessibility for Web Design", issuer: "LinkedIn Learning", issued: "2020-08" },
  { name: "React.js Essential Training", issuer: "LinkedIn Learning", issued: "2020-07" },
  { name: "UX Foundations: Accessibility", issuer: "LinkedIn Learning", issued: "2020-07" },
  { name: "Using Accessibility to Improve SEO", issuer: "LinkedIn Learning", issued: "2020-07" },
  { name: "Online Marketing Fundamentals", issuer: "Google", issued: "2017-06" },
  {
    name: "Front-End Web Developer",
    issuer: "Lynda.com",
    issued: "2016-07",
    url: "https://www.linkedin.com/learning/paths/explore-a-career-in-front-end-web-development",
  },
];

export interface Recommendation {
  name: string;
  /** The person's own headline when they wrote the recommendation. */
  title: string;
  relation: string;
  /** ISO date. */
  date: string;
  /** Their words, unchanged. "[…]" marks a cut. */
  quote: string;
}

export const RECOMMENDATIONS: Recommendation[] = [
  {
    name: "Gaspard Strauss",
    title: "B2B Marketing Growth at Famly",
    relation: "Managed Jason directly",
    date: "2026-12-03",
    quote:
      "In 2 months, Yasen moved our entire website from a legacy Webflow environment to a Astro framework, Sanity as a headless CMS and hosted on AWS. He migrated thousands of pages, rebuilt an entire components library on a brand new tech stack. The best part is he did it with his army of agents 2 weeks faster than the plan.",
  },
  {
    name: "Evgenios Pampoukos",
    title: "Senior Frontend Engineer",
    relation: "Worked with Jason on the same team",
    date: "2023-08-16",
    quote:
      "Yasen also excels in Accessibility, making sure that our development is user-friendly and inclusive. He is by far the most talented developer I've worked with in this area and his expertise has been a significant source of learning for me.",
  },
  {
    name: "Roman Dropsy",
    title: "Senior Growth Marketing Manager",
    relation: "Worked with Jason on the same team",
    date: "2026-03-09",
    quote:
      "As a web developer, he's reliable, skilled, and genuinely cares about building things well. […] He's always helpful, willing to go the extra mile, and constantly pushing himself to learn and improve his skills.",
  },
  {
    name: "Jannik Jakobsen",
    title: "Frontend developer at Fullrate",
    relation: "Worked with Jason on the same team",
    date: "2023-07-30",
    quote:
      "Yasen's expertise lies in his abilities and interest to understand and recognize the best approach for creating an accessible website. His feedback on this topic has been invaluable and has eased the development process on many occasions.",
  },
  {
    name: "Rasmus Kalms",
    title: "CPO, Atlas & AI at Shaman",
    relation: "Managed Jason directly",
    date: "2016-01-19",
    quote:
      "I've never seen him unprepared or overwhelmed, no matter the project he was working on. He consistently manages to over deliver. A true asset to any team!",
  },
  {
    name: "Jakob Bagterp",
    title: "Independent Digital Consultant & Advisor",
    relation: "Was senior to Jason",
    date: "2013-07-06",
    quote:
      "Yasen is a talented front-end developer who has a keen eye for details and works swiftly and systematically. As a project manager, it's always a pleasure to work with team members who take responsibility, learn quickly and deliver great quality - on time.",
  },
  {
    name: "Viyan Lufta",
    title: "Senior Project Manager at Novo Nordisk",
    relation: "Worked with Jason on the same team",
    date: "2013-07-05",
    quote:
      "Reliable people keep their promises. In my experience, Yasen has always kept his word without ever calling attention to this.",
  },
];

export interface Volunteering {
  organisation: string;
  role: string;
  start: string;
  end?: string;
  summary: string;
}

export const VOLUNTEERING: Volunteering[] = [
  {
    organisation: "HackYourFuture Denmark",
    role: "Mentor, session assistant and assignment reviewer",
    start: "2024-04",
    summary:
      "HackYourFuture helps refugees, asylum seekers and others who face barriers to tech jobs in Denmark. I assist at Sunday sessions, review trainees' code during the week, and take portraits and event photos. In 2025 I joined the team that rewrote the curriculum to include AI and current coding methods.",
  },
  {
    organisation: "Nordic Women in Tech Awards",
    role: "Change maker",
    start: "2019-01",
    end: "2022-11",
    summary:
      "I built the official website and the jury's voting platform, designed social media graphics and proofread email campaigns. On event days I welcomed guests and worked with the photographers.",
  },
  {
    organisation: "WonderCoders",
    role: "Mentor",
    start: "2018-07",
    end: "2020-11",
    summary:
      "WonderCoders is an NGO that works to close the gender gap in tech. I mentored at a boot camp and meetups, held a full-day workshop, kept three websites up to date and led a team of volunteers.",
  },
  {
    organisation: "GreenKayak",
    role: "Volunteer",
    start: "2018-06",
    end: "2025-07",
    summary:
      "GreenKayak lends out kayaks for free to people who collect rubbish from the water. I took part in and coordinated clean-up events, among them one that collected 525 kg in a day, and led company tours with another kayak instructor.",
  },
];

export interface Education {
  school: string;
  degree: string;
  start: number;
  end: number;
}

export const EDUCATION: Education[] = [
  {
    school: "EK, Erhvervsakademi København",
    degree: "Bachelor, Web Development",
    start: 2010,
    end: 2012,
  },
  {
    school: "Copenhagen Business Academy",
    degree: "Academy Professional, Multimedia Design and Communication",
    start: 2008,
    end: 2010,
  },
];
