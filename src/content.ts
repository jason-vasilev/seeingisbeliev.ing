import { getCollection } from "astro:content";

// Drafts show in `npm run dev` and stay out of the built site.
const isVisible = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;

export async function getPosts() {
  const posts = await getCollection("blog", isVisible);
  return posts.toSorted((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

export async function getProjects() {
  const projects = await getCollection("projects", isVisible);
  return projects.toSorted((a, b) => a.data.order - b.data.order);
}
