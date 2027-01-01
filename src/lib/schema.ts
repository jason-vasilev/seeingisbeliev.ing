// Builds the JSON-LD for every page. One graph per page; nodes link to each
// other by @id, and the Person and WebSite nodes are the same everywhere.
//
// Rule: the schema may only state what the page also shows to readers.

import { CONTACT_LINKS, PERSON, SITE } from "../consts";

// Set by `site` in astro.config.mjs.
const ORIGIN = import.meta.env.SITE;

/** Turns a root-relative path into the absolute URL of the live site. */
export const absoluteUrl = (path: string) => new URL(path, ORIGIN).href;

export const PERSON_ID = absoluteUrl("/#person");
export const WEBSITE_ID = absoluteUrl("/#website");
export const BLOG_ID = absoluteUrl("/blog/#blog");

type Node = Record<string, unknown>;

export interface Crumb {
  name: string;
  path: string;
}

/** The owner. `detailed` adds what only the About page shows. */
export function personNode(detailed?: {
  image?: string;
  credentials?: { name: string; issuer: string; issued: string; url?: string }[];
  alumniOf?: string[];
}): Node {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PERSON.name,
    alternateName: PERSON.alternateName,
    url: absoluteUrl("/about/"),
    jobTitle: PERSON.role,
    worksFor: { "@type": "Organization", name: PERSON.employer.name, url: PERSON.employer.url },
    address: { "@type": "PostalAddress", addressLocality: "Copenhagen", addressCountry: "DK" },
    knowsAbout: [...PERSON.expertise],
    sameAs: CONTACT_LINKS.filter(({ profile }) => profile).map(({ href }) => href),
    ...(detailed?.image && { image: absoluteUrl(detailed.image) }),
    ...(detailed?.alumniOf && {
      alumniOf: detailed.alumniOf.map((name) => ({ "@type": "CollegeOrUniversity", name })),
    }),
    ...(detailed?.credentials && {
      hasCredential: detailed.credentials.map(({ name, issuer, issued, url }) => ({
        "@type": "EducationalOccupationalCredential",
        name,
        credentialCategory: "certificate",
        recognizedBy: { "@type": "Organization", name: issuer },
        dateCreated: issued,
        ...(url && { url }),
      })),
    }),
  };
}

export function websiteNode(): Node {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: absoluteUrl("/"),
    name: SITE.name,
    alternateName: SITE.domain,
    description: SITE.description,
    inLanguage: SITE.locale,
    publisher: { "@id": PERSON_ID },
  };
}

export function breadcrumbNode(path: string, crumbs: Crumb[]): Node {
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(path)}#breadcrumb`,
    itemListElement: [{ name: "Home", path: "/" }, ...crumbs].map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  };
}

interface PageInput {
  path: string;
  name: string;
  description: string;
  type?: "WebPage" | "ProfilePage" | "CollectionPage" | "AboutPage";
  /** The @id of the thing this page is about. */
  mainEntity?: string;
  crumbs?: Crumb[];
}

export function webPageNode({ path, name, description, type = "WebPage", mainEntity, crumbs }: PageInput): Node {
  const url = absoluteUrl(path);
  return {
    "@type": type,
    "@id": `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: SITE.locale,
    isPartOf: { "@id": WEBSITE_ID },
    ...(mainEntity && { mainEntity: { "@id": mainEntity } }),
    ...(crumbs && { breadcrumb: { "@id": `${url}#breadcrumb` } }),
  };
}

export function blogNode(description: string): Node {
  return {
    "@type": "Blog",
    "@id": BLOG_ID,
    url: absoluteUrl("/blog/"),
    name: `${SITE.name} blog`,
    description,
    inLanguage: SITE.locale,
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
  };
}

export interface PostingInput {
  path: string;
  title: string;
  description: string;
  summary: string;
  date: Date;
  updated?: Date;
  category: string;
  tags: string[];
  /** The cover as it is shown on the page: its built URL and its size. */
  image?: { url: string; width: number; height: number };
  wordCount: number;
  /** The @id of the project this post is a case study of. */
  about?: string;
}

export function blogPostingNode(post: PostingInput): Node {
  const url = absoluteUrl(post.path);
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: { "@id": `${url}#webpage` },
    isPartOf: { "@id": BLOG_ID },
    headline: post.title,
    description: post.description,
    abstract: post.summary,
    datePublished: post.date.toISOString(),
    dateModified: (post.updated ?? post.date).toISOString(),
    author: { "@id": PERSON_ID },
    publisher: { "@id": PERSON_ID },
    articleSection: post.category,
    keywords: post.tags.join(", "),
    wordCount: post.wordCount,
    inLanguage: SITE.locale,
    ...(post.image && {
      image: {
        "@type": "ImageObject",
        url: absoluteUrl(post.image.url),
        width: post.image.width,
        height: post.image.height,
      },
    }),
    ...(post.about && { about: { "@id": post.about } }),
  };
}

export interface ProjectInput {
  id: string;
  title: string;
  description: string;
  kind: "own" | "client";
  client?: string;
  agency?: string;
  year: number;
  url?: string;
  repo?: string;
  stack: string[];
  postPath: string;
}

export const projectId = (id: string) => `${absoluteUrl("/projects/")}#${id}`;

/** A personal project with a repository is source code; the rest are creative works. */
export function projectNode(project: ProjectInput): Node {
  const isCode = project.kind === "own" && Boolean(project.repo);
  return {
    "@type": isCode ? "SoftwareSourceCode" : "CreativeWork",
    "@id": projectId(project.id),
    name: project.title,
    description: project.description,
    dateCreated: String(project.year),
    keywords: project.stack.join(", "),
    subjectOf: { "@id": `${absoluteUrl(project.postPath)}#article` },
    ...(project.kind === "own"
      ? { author: { "@id": PERSON_ID } }
      : { contributor: { "@id": PERSON_ID } }),
    ...(project.url && { url: project.url }),
    ...(isCode && { codeRepository: project.repo }),
    ...(project.client && { sourceOrganization: { "@type": "Organization", name: project.client } }),
    ...(project.agency && { producer: { "@type": "Organization", name: project.agency } }),
  };
}

export function itemListNode(path: string, items: { name: string; path: string }[]): Node {
  return {
    "@type": "ItemList",
    "@id": `${absoluteUrl(path)}#list`,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  };
}

/** Wraps nodes in one graph. Person and WebSite are added to every page. */
export function graph(...nodes: Node[]) {
  const hasPerson = nodes.some((node) => node["@id"] === PERSON_ID);
  return {
    "@context": "https://schema.org",
    "@graph": [websiteNode(), ...(hasPerson ? [] : [personNode()]), ...nodes],
  };
}
