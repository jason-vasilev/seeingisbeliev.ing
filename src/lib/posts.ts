// Pure helpers for posts. They take plain data, so unit tests can call them
// without Astro.

export interface PostLike {
  id: string;
  data: { date: Date; category: string; tags: string[] };
}

/**
 * Picks the posts most like `post`: a shared tag counts twice as much as a
 * shared category, and newer posts win a tie.
 */
export function relatedPosts<T extends PostLike>(post: T, all: readonly T[], limit = 3): T[] {
  const tags = new Set(post.data.tags);
  return all
    .filter((other) => other.id !== post.id)
    .map((other) => ({
      other,
      score:
        other.data.tags.filter((item) => tags.has(item)).length * 2 +
        (other.data.category === post.data.category ? 1 : 0),
    }))
    .filter(({ score }) => score > 0)
    .toSorted(
      (a, b) => b.score - a.score || b.other.data.date.getTime() - a.other.data.date.getTime(),
    )
    .slice(0, limit)
    .map(({ other }) => other);
}

/** Every tag in use, with the number of posts that carry it, most used first. */
export function countTags(posts: readonly PostLike[]): { tag: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const { data } of posts) {
    for (const item of data.tags) counts.set(item, (counts.get(item) ?? 0) + 1);
  }
  return [...counts]
    .map(([tag, count]) => ({ tag, count }))
    .toSorted((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}

/** "web-performance" becomes "Web performance". Short tags stay upper case. */
export function tagLabel(tag: string): string {
  const words = tag.replaceAll("-", " ");
  if (words.length <= 3) return words.toUpperCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

const WORDS_PER_MINUTE = 220;

/** Minutes to read `text`, never less than one. */
export function readingTime(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });
const monthFormat = new Intl.DateTimeFormat("en-GB", {
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** "22 December 2026". Dates in content have no time, so UTC keeps the day. */
export function formatDate(date: Date): string {
  return dateFormat.format(date);
}

/** "2024-04" becomes "Apr 2024". */
export function formatMonth(yearMonth: string): string {
  return monthFormat.format(new Date(`${yearMonth}-01T00:00:00Z`));
}

/** Posts on each page of the blog index. */
export const BLOG_PAGE_SIZE = 12;

export function pageCount(posts: number, size = BLOG_PAGE_SIZE): number {
  return Math.max(1, Math.ceil(posts / size));
}
