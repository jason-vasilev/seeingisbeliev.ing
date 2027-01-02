# seeingisbeliev.ing

Portfolio and tech blog, built with [Astro](https://astro.build). All content is static and lives in this repository.

## Setup

You need the Node version in `.nvmrc` and [gitleaks](https://github.com/gitleaks/gitleaks) (`brew install gitleaks`).

```sh
npm install   # also turns on the git hooks in .githooks/
npm run dev
```

## Commands

| Command                | Result                                                |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | Starts a local server, with drafts                    |
| `npm run build`        | Builds the site to `dist/`                            |
| `npm run preview`      | Serves the built site                                 |
| `npm run check`        | Checks types                                          |
| `npm run lint`         | Runs oxlint                                           |
| `npm run test`         | Runs unit tests (Vitest)                              |
| `npm run test:e2e`     | Builds, then tests every page in a browser            |
| `npm run test:secrets` | Tests the secret check itself                         |
| `npm run lighthouse`   | Builds, then scans every page; each needs 100         |
| `npm run secrets`      | Scans the git history for secrets                     |
| `npm run secrets:dist` | Scans the built site for secrets and source maps      |
| `npm run audit`        | Fails on any known vulnerability in a package         |
| `npm run verify`       | Lint, types, all tests, build and secret scan in one  |

The browser tests need Chromium once: `npx playwright install chromium`. The Lighthouse scan needs Chrome. It builds and serves the site itself.

## Quality gates

Each pull request must pass four jobs in `.github/workflows/site.yml`:

1. `secrets`: the secret check over the whole history, and a test of the check itself.
2. `build`: package audit, lint, types, unit tests, build, secret scan of `dist/`.
3. `e2e`: Playwright on every built page: one `h1`, metadata, no console or policy errors, and axe (WCAG 2.1 AA) in light and dark mode.
4. `lighthouse`: Unlighthouse with mobile throttling. Every built page must score 100 in all four categories; a page that was not measured fails.

The pre-commit hook runs `scripts/check-secrets.sh staged`. It stops a commit that holds a secret, a file such as `.env` or a private key, or an image that still carries metadata (which can include a location). Remove the metadata with `node scripts/strip-image-metadata.mjs <file>`, then stage the file again. The script encodes the image again in place, so keep your original outside the repository. In an SVG, remove the `<metadata>` element and the editor attributes by hand. The commit-msg hook reads the commit message. The pre-push hook scans the whole history once more: every branch, tag and stash, with the commit messages.

## Page counter

[GoatCounter](https://www.goatcounter.com/) counts page views, without cookies. `public/count.js` is GoatCounter's own script, served from this site so that no script from another origin runs here. `SITE.counter` in `src/consts.ts` holds the address the counts go to, and the Content Security Policy allows that one address. Nothing is counted on localhost. To update the script, compare the new `https://gc.zgo.at/count.js` with the copy, replace it, and change the hash in `tests/unit/counter-script.test.ts`.

## Working with Claude Code

`CLAUDE.md` holds the project rules. `.claude/agents/` holds seven subagents (code quality, performance, accessibility, design and UX, security, tests, AEO) and `.claude/skills/` the skills they load. Tasks that need you are in `TODO.md`.

## Content

- Posts: `src/content/blog/*.md`. Each has a category, tags and a summary; the fields are in `src/content.config.ts`.
- Projects: `src/content/projects/*.md`. Each names the post that tells its story.
- Categories: `src/data/categories.ts`. Experience, certificates and recommendations: `src/data/about.ts`.
- Name, introduction and links: `src/consts.ts`
- Post covers: a post without its own picture shows the cover of its category, on light or dark paper to match the reader's system. `node scripts/make-covers.mjs` draws the covers and the social card again.
- Tags: a tag is written in lower case with hyphens (`technical-seo`). Its label comes from `tagLabel` in `src/lib/posts.ts`; add a word to `TAG_WORDS` there when a tag holds a name with capitals (`seo` becomes `SEO`). A tag page with one post stays out of search results until a second post gets the tag.
- A Markdown link in a post to another site gets `rel="noopener noreferrer"` at build time. A link written as raw HTML must carry it itself.
- `/llms.txt` lists the pages and posts for language models. It is built from the same content.

Set `draft: true` to keep a post or project out of the built site.

## CSS

Use [BEM](https://getbem.com) class names (`block__element--modifier`) in each component's `<style>` tag. Shared variables and base styles are in `src/styles/global.css`.

## Deployment

`.github/workflows/site.yml` publishes `main` to GitHub Pages. A merge runs `secrets` and `build` again, then deploys. It skips `e2e` and `lighthouse`, because the pull request already passed them on the same code. The **Protect main** ruleset (**Settings > Rules**) makes that true: all four jobs must pass, on a branch that is up to date with `main`. Keep it active. To run all four jobs on `main`, start the workflow by hand from the **Actions** tab.

Until `launched` is `true` in `src/consts.ts`, `robots.txt` blocks all crawlers. In the repository, **Settings > Pages > Source** must be **GitHub Actions**.
