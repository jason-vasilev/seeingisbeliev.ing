import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { PERSON, SITE } from "../consts";
import { getPosts, postUrl } from "../content";
import { getCategory } from "../data/categories";
import { tagLabel } from "../lib/posts";

export async function GET(context: APIContext) {
  const { site } = context;
  if (!site) throw new Error("Set `site` in astro.config.mjs: the feed needs it for its links.");
  const posts = await getPosts();
  return rss({
    title: `${SITE.name}: blog of ${PERSON.name}`,
    description: SITE.description,
    site,
    xmlns: { atom: "http://www.w3.org/2005/Atom", dc: "http://purl.org/dc/elements/1.1/" },
    items: posts.map((post) => ({
      title: post.data.title,
      // The summary answers the title, so it serves feed readers best.
      description: post.data.summary,
      pubDate: post.data.date,
      link: postUrl(post),
      categories: [getCategory(post.data.category).name, ...post.data.tags.map(tagLabel)],
      // RSS allows only an email address in <author>, so the name goes here.
      customData: `<dc:creator>${PERSON.name}</dc:creator>`,
    })),
    customData: [
      `<language>${SITE.locale}</language>`,
      `<atom:link href="${new URL("rss.xml", site).href}" rel="self" type="application/rss+xml"/>`,
    ].join(""),
  });
}
