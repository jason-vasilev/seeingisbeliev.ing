# seeingisbeliev.ing

Portfolio and tech blog, built with [Astro](https://astro.build). All content is static and lives in this repository.

## Setup

You need the Node version in `.nvmrc` and [gitleaks](https://github.com/gitleaks/gitleaks) (`brew install gitleaks`).

```sh
npm install   # also turns on the pre-commit hook
npm run dev
```

## Commands

| Command           | Result                             |
| ----------------- | ---------------------------------- |
| `npm run dev`     | Starts a local server, with drafts |
| `npm run build`   | Builds the site to `dist/`         |
| `npm run preview` | Serves the built site              |
| `npm run check`   | Checks types                       |
| `npm run lint`    | Runs oxlint                        |

## Content

- Posts: `src/content/blog/*.md`
- Projects: `src/content/projects/*.md`
- Name, introduction and links: `src/consts.ts`

Set `draft: true` to keep a post or project out of the built site.

## CSS

Use [BEM](https://getbem.com) class names (`block__element--modifier`) in each component's `<style>` tag. Shared variables and base styles are in `src/styles/global.css`.

## Deployment

`.github/workflows/site.yml` publishes `main` to GitHub Pages. Until the site has content, `public/robots.txt` blocks all crawlers. In the repository, **Settings > Pages > Source** must be **GitHub Actions**.
