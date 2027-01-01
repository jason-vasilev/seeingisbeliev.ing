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

interface PersonDetail {
  /** Role and employer: for the pages that show them. */
  role?: boolean;
  /** The city: for the pages that show it. */
  city?: boolean;
  /** What only the About page shows. */
  profile?: {
    image: string;
    credentials: { name: string; issuer: string; issued: string; url?: string }[];
    alumniOf: string[];
  };
}

/**
 * The owner. With no argument it holds what every page shows in its footer:
 * the name and the profiles. A page adds only the facts it shows itself.
 */
export function personNode({ role, city, profile }: PersonDetail = {}): Node {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: PERSON.name,
    url: absoluteUrl("/about/"),
    sameAs: CONTACT_LINKS.filter((link) => link.profile).map(({ href }) => href),
    ...(role && {
      jobTitle: PERSON.role,
      worksFor: { "@type": "Organization", name: PERSON.employer.name, url: PERSON.employer.url },
    }),
    ...(city && {
      address: {
        "@type": "PostalAddress",
        addressLocality: PERSON.city,
        addressCountry: PERSON.countryCode,
      },
    }),
    ...(profile && {
      alternateName: PERSON.alternateName,
      knowsAbout: [...PERSON.expertise],
      image: absoluteUrl(profile.image),
      alumniOf: profile.alumniOf.map((name) => ({ "@type": "CollegeOrUniversity", name })),
      hasCredential: profile.credentials.map(({ name, issuer, issued, url }) => ({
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

// One place builds each id, so a reference cannot drift from its node.
const pageId = (path: string) => `${absoluteUrl(path)}#webpage`;
const breadcrumbId = (path: string) => `${absoluteUrl(path)}#breadcrumb`;
export const articleId = (path: string) => `${absoluteUrl(path)}#article`;
export const listId = (path: string) => `${absoluteUrl(path)}#list`;
export const projectId = (id: string) => `${absoluteUrl("/projects/")}#${id}`;

export function breadcrumbNode(path: string, crumbs: Crumb[]): Node {
  return {
    "@type": "BreadcrumbList",
    "@id": breadcrumbId(path),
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
  type?: "WebPage" | "ProfilePage" | "CollectionPage";
  /** The @id of the main thing on this page: a person, a post or a list. */
  mainEntity?: string;
  /** The @id of what this page is about, when that is not the main thing. */
  about?: string;
  /** True when the page shows a breadcrumb trail. Pair it with breadcrumbNode. */
  breadcrumb?: boolean;
}

export function webPageNode({
  path,
  name,
  description,
  type = "WebPage",
  mainEntity,
  about,
  breadcrumb,
}: PageInput): Node {
  return {
    "@type": type,
    "@id": pageId(path),
    url: absoluteUrl(path),
    name,
    description,
    inLanguage: SITE.locale,
    isPartOf: { "@id": WEBSITE_ID },
    ...(about && { about: { "@id": about } }),
    ...(mainEntity && { mainEntity: { "@id": mainEntity } }),
    ...(breadcrumb && { breadcrumb: { "@id": breadcrumbId(path) } }),
  };
}

/**
 * The blog. The blog index passes its description and gets the whole node.
 * A post page passes nothing and gets a short node, so that a reader of that
 * one page knows what the post is part of.
 */
export function blogNode(description?: string): Node {
  return {
    "@type": "Blog",
    "@id": BLOG_ID,
    url: absoluteUrl("/blog/"),
    name: `${SITE.name} blog`,
    ...(description && {
      description,
      inLanguage: SITE.locale,
      isPartOf: { "@id": WEBSITE_ID },
      mainEntityOfPage: { "@id": pageId("/blog/") },
      author: { "@id": PERSON_ID },
      publisher: { "@id": PERSON_ID },
    }),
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
  /** Tags as the page shows them: labels, not slugs. */
  tags: string[];
  /** The cover as it is shown on the page: its built URL and its size. */
  image?: { url: string; width: number; height: number };
  wordCount: number;
  /** The @id of the project this post is a case study of. */
  about?: string;
}

export function blogPostingNode(post: PostingInput): Node {
  return {
    "@type": "BlogPosting",
    "@id": articleId(post.path),
    url: absoluteUrl(post.path),
    mainEntityOfPage: { "@id": pageId(post.path) },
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
  /** The path of the case study. Leave out while that post is a draft. */
  postPath?: string;
}

/** A personal project with a repository is source code; the rest are creative works. */
const isSourceCode = (project: Pick<ProjectInput, "kind" | "repo">) =>
  project.kind === "own" && Boolean(project.repo);

/** What a case study shows of its project: the name, the text and the links. */
export function projectSummaryNode(
  project: Pick<ProjectInput, "id" | "title" | "description" | "kind" | "url" | "repo">,
): Node {
  return {
    "@type": isSourceCode(project) ? "SoftwareSourceCode" : "CreativeWork",
    "@id": projectId(project.id),
    name: project.title,
    description: project.description,
    ...(project.url && { url: project.url }),
    ...(isSourceCode(project) && { codeRepository: project.repo }),
  };
}

/** The whole project, as the projects page shows it. */
export function projectNode(project: ProjectInput): Node {
  return {
    ...projectSummaryNode(project),
    dateCreated: String(project.year),
    keywords: project.stack.join(", "),
    ...(project.postPath && { subjectOf: { "@id": articleId(project.postPath) } }),
    ...(project.kind === "own"
      ? { author: { "@id": PERSON_ID } }
      : { contributor: { "@id": PERSON_ID } }),
    ...(project.client && { sourceOrganization: { "@type": "Organization", name: project.client } }),
    ...(project.agency && { producer: { "@type": "Organization", name: project.agency } }),
  };
}

/**
 * The list a page shows. An item with a `path` is a page of its own. An item
 * with an `id` is a node in the same graph, and the list points at it.
 */
export function itemListNode(
  path: string,
  items: ({ name: string } & ({ path: string } | { id: string }))[],
): Node {
  return {
    "@type": "ItemList",
    "@id": listId(path),
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      ...("id" in item ? { item: { "@id": item.id } } : { url: absoluteUrl(item.path) }),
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
