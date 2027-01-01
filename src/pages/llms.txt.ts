import type { APIRoute } from "astro";
import { NAVIGATION, PERSON, SITE } from "../consts";
import { categoryUrl, getPosts, postUrl } from "../content";
import { CATEGORIES } from "../data/categories";
import { SUMMARY_HEADING } from "../lib/posts";

// A plain-text guide to the site for language models, in the llms.txt
// form: a title, a summary, then lists of links with one line on each.
// It is built from the same facts as the pages.
export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error("Set `site` in astro.config.mjs: llms.txt needs it for its links.");
  const link = (label: string, path: string, note?: string) =>
    `- [${label}](${new URL(path, site).href})${note ? `: ${note}` : ""}`;

  const posts = await getPosts();
  const categories = CATEGORIES.filter(({ slug }) => posts.some(({ data }) => data.category === slug));

  const text = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    `${PERSON.name} is a ${PERSON.role} at ${PERSON.employer.name} in ${PERSON.location}. Every post opens with a short summary under the heading "${SUMMARY_HEADING}".`,
    "",
    "## Pages",
    "",
    ...NAVIGATION.map(({ href, label }) => link(label, href)),
    link("Blog feed (RSS)", "/rss.xml"),
    "",
    "## Posts",
    "",
    ...posts.map((post) => link(post.data.title, postUrl(post), post.data.description)),
    "",
    "## Categories",
    "",
    ...categories.map(({ slug, name, description }) => link(name, categoryUrl(slug), description)),
    "",
  ].join("\n");

  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
};
