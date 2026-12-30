---
name: blog-writing
description: How to write and edit a post for this blog. Frontmatter fields, the summary block, plain English, structure, code samples, image alt text and internal links. Use when you draft, edit or review a Markdown file in src/content/blog/, or write any prose for the site.
---

# Blog writing

A post here is written by one engineer for other engineers. It says something true and useful in plain English, shows the real code and is short enough to finish. It must not read as if a machine wrote it.

## The file

Posts are Markdown files in `src/content/blog/`. The file name is the URL: `view-transitions-without-javascript.md` becomes `/blog/view-transitions-without-javascript/`. Use lowercase words with hyphens. Do not change a file name after the post is published.

## Frontmatter

`src/content.config.ts` is the source of truth. Read it before you write frontmatter. A field that the schema does not define is dropped without an error.

```yaml
---
title: View transitions without JavaScript
description: How to animate between pages of a static site with two lines of CSS, and where the browser support ends.
date: 2026-11-02
updated: 2026-12-18
draft: true
---
```

| Field | Rule |
| --- | --- |
| `title` | Sentence case. Under 60 characters; a title that would pass 60 with the site name after it goes into `<title>` without that name. Says what the post is about; no pun that hides the topic. It becomes the `<h1>` and the `<title>`. |
| `description` | One or two sentences, 120 to 160 characters. It is the meta description and the text in post lists. It states the answer or the promise, not "In this post I". |
| `date` | Publication date, `YYYY-MM-DD`. Never changes. |
| `updated` | Only when the content changed in substance. Not for a typo. |
| `draft` | `true` until the owner approves the post. Drafts show in `npm run dev` and stay out of the build. |

The site plan adds fields for the summary, one category, tags, a cover image with alt text, and the related project. Use each one only when the schema defines it, with the exact name the schema uses. One category per post. Three to six tags, reused from existing posts where they fit; check the spelling against the tags already in use.

## Structure

1. **Summary first.** The post opens with 2 to 4 sentences, or 3 to 5 short takeaways, that give the answer. A reader who stops there has still learned the main point. Write it last. It must stand alone: no "this post", no "as shown below".
2. **A lead that names a concrete problem.** One short paragraph. Start with the thing that broke, the question, or the claim. Do not announce the topic.
3. **Sections that each make one point.** Read only the headings in order: they must tell the story. "Overview", "Details" and "Conclusion" tell nothing.
4. **What this does not solve.** State limits, browser support, cost and what you have not tested.
5. **An ending the reader can use.** A command to run, a file to read, a thing to check. No summary of the summary.

Headings:

- The body starts at `##`. The layout renders the title as the only `<h1>`.
- Do not skip a level. Do not use bold text as a heading.
- Sentence case. Use a question where a reader would ask one ("Why does the font shift?"); do not force it.
- The first sentence under a heading answers the heading.

Good opening:

> A cross-document view transition needs two lines of CSS and no script. It works in Chrome, Edge and Safari; other browsers load the page as before. The hard part is naming elements so that the right ones move.

Bad opening:

> In today's fast-paced web landscape, seamless navigation has become more important than ever. In this post, we'll delve into the exciting world of view transitions.

## Plain English

Follow Orwell's six rules:

1. Never use a metaphor, simile or other figure of speech that you are used to seeing in print.
2. Never use a long word where a short one will do.
3. If it is possible to cut a word, cut it.
4. Never use the passive where you can use the active.
5. Never use a foreign phrase, a scientific word or a jargon word if there is an everyday English word.
6. Break any of these rules sooner than say something barbarous.

And for technical prose:

- Short sentences. One main statement in each.
- Name the actor: "the browser caches the file", not "the file is cached".
- One term for one thing. If it is a "component" in the first paragraph, it is not a "module" in the third.
- Use the exact technical term, and define it in one sentence the first time.
- Write steps as instructions: condition, action, result.
- First person is fine. "I shipped this and it broke" is better than "issues were encountered".
- One opinion per post, with evidence.
- Use the spelling of the existing posts. Do not mix British and American.

## Do not sound generated

Remove each of these on sight.

| Tell | Do this |
| --- | --- |
| Em dashes used as a habit | Use a full stop, a comma, a colon or brackets. A post should not need one. |
| "It's not X, it's Y" | State Y. |
| Groups of three adjectives or phrases | Keep the one that is true. |
| "seamless", "robust", "powerful", "cutting-edge", "game-changing" | Show what it does and let the reader judge. |
| "delve", "leverage", "landscape", "testament", "pivotal", "crucial" | Use the plain word or cut the sentence. |
| Sentences that end in "-ing" comment ("...highlighting the need for...") | Cut the tail. |
| "It is important to note that", "In order to", "It's worth mentioning" | Say the thing. |
| "serves as", "acts as", "stands as" | "is" |
| "Experts say", "many developers believe" | Name the source or cut it. |
| "In conclusion", "the possibilities are endless" | End on something the reader can do. |
| Bold on every other phrase | Bold a term once, when you define it. |
| Emoji in prose or as bullets | None. |
| Questions you then answer yourself ("So what does this mean?") | Write the answer. |

Then read the post aloud. Fix every sentence you stumble on.

## Code

- Every code block has a language: ` ```ts `, ` ```css `, ` ```astro `, ` ```sh `.
- Use code that you ran. Give the version of the tool. Never invent an API, a flag or a number.
- The sentence before a block says what to look for. The sentence after says what happened.
- Keep blocks short. Cut what the point does not need and mark the cut with a comment.
- Use inline code for names of files, functions, properties and commands.
- Put data that has rows and columns in a table. Put steps in a numbered list.

## Images

- Store images next to the post or in `src/assets/` and reference them with a relative path, so that Astro optimises them. Never link a file in `public/` or on another site.
- Every image has alt text that says what the image shows and why it is there, in one or two sentences. Do not start with "Image of". Include the text of a screenshot if the text matters.
- A purely decorative image gets empty alt text: `![](./divider.png)`. Ask first whether the post needs it.
- A chart or diagram: the conclusion goes in the alt text, the data goes in the prose or a table.
- Do not put text that must be read into an image.

```md
![Network panel with the font request starting 1.2 s after the HTML, which is the cause of the late headline](./late-font-request.png)
```

## Links

- Link text names the destination: "the [Astro fonts guide](https://docs.astro.build/en/guides/fonts/)", never "click here" or a bare URL.
- Link to two or three related posts on this blog where they help the reader, with their real titles or a clear phrase.
- A post about a project links to that project's entry on the projects page, and the project entry links back to the post.
- When you publish a post, add one link to it from the most closely related older post.
- Link to primary sources: the spec, the docs, the repository. Give the date or version for a fact that can go stale.
- Internal links are root-relative and end with a slash: `/blog/other-post/`.

## Placeholder text

When the owner has not supplied the text (a bio, a project description), write a short placeholder that is clearly marked, and list it in the project's to-do file. Never invent facts about a person, an employer, a client or a date.

```md
<!-- TODO(owner): replace this placeholder with a real two-sentence introduction. -->
```

## Before you hand it over

- [ ] Frontmatter matches the schema; `draft: true` unless told otherwise.
- [ ] The summary stands alone and gives the answer.
- [ ] Headings in order tell the story; none is skipped.
- [ ] Every claim has code, a number or a source.
- [ ] Every item in the "generated" table is gone. Search the file for the em dash character.
- [ ] Every image has alt text. Every link text names its destination.
- [ ] Two or three internal links, and the project link if there is a project.
- [ ] `npm run build` passes. A draft is not in the build, so check its look in `npm run dev`; check a published post in `npm run preview`.
- [ ] You read it aloud once.
