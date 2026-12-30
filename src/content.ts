import { getCollection, type CollectionEntry } from "astro:content";
import type { CategorySlug } from "./data/categories";
import { countTags } from "./lib/posts";

export type Post = CollectionEntry<"blog">;
export type Project = CollectionEntry<"projects">;

// Drafts show in `npm run dev` and stay out of the built site.
const isVisible = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;

/** Public posts, newest first. */
export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection("blog", isVisible);
  return posts.toSorted((a, b) => b.data.date.getTime() - a.data.date.getTime());
}

/** Public projects in their set order. */
export async function getProjects(): Promise<Project[]> {
  const projects = await getCollection("projects", isVisible);
  return projects.toSorted((a, b) => a.data.order - b.data.order);
}

export async function getPostsByCategory(category: CategorySlug): Promise<Post[]> {
  return (await getPosts()).filter(({ data }) => data.category === category);
}

export async function getPostsByTag(tag: string): Promise<Post[]> {
  return (await getPosts()).filter(({ data }) => data.tags.includes(tag));
}

export async function getTags() {
  return countTags(await getPosts());
}

/** The project a post is the case study of, if there is one. */
export async function getProjectForPost(post: Post): Promise<Project | undefined> {
  return (await getProjects()).find(({ data }) => data.post.id === post.id);
}

export const postUrl = (post: Pick<Post, "id">) => `/blog/${post.id}/`;
export const categoryUrl = (slug: string) => `/blog/category/${slug}/`;
export const tagUrl = (tag: string) => `/blog/tag/${tag}/`;
export const projectAnchor = (project: Pick<Project, "id">) => `/projects/#${project.id}`;
