// Turns content into rows for EntryList.astro.
import type { Entry } from "../components/EntryList.astro";
import { postUrl, type Post } from "../content";
import { getCategory } from "../data/categories";
import { formatDate } from "./posts";

/** Shared by a post's row in a list and the heading on its page. */
export const postTransitionName = (id: string) => `post-${id.replaceAll(/[^a-z0-9-]/gi, "-")}`;

export function postEntry(post: Post): Entry {
  const { title, description, date, category } = post.data;
  return {
    href: postUrl(post),
    title,
    description,
    meta: [formatDate(date), getCategory(category).name],
    datetime: date.toISOString().slice(0, 10),
    transitionName: postTransitionName(post.id),
  };
}
