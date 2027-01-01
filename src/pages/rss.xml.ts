import rss from "@astrojs/rss";
import type { APIContext } from "astro";
import { PERSON, SITE } from "../consts";
import { getPosts, postUrl } from "../content";
import { getCategory } from "../data/categories";

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: `${SITE.name}: blog of ${PERSON.name}`,
    description: SITE.description,
    site: context.site!,
    items: posts.map((post) => ({
      title: post.data.title,
      // The summary answers the title, so it serves feed readers best.
      description: post.data.summary,
      pubDate: post.data.date,
      link: postUrl(post),
      categories: [getCategory(post.data.category).name, ...post.data.tags],
      author: PERSON.name,
    })),
    customData: `<language>${SITE.locale}</language>`,
  });
}
