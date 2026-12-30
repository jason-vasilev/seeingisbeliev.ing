# seeingisbeliev.ing

Portfolio and blog of Jason (Yasen) Vasilev. Astro, fully static, no CMS, hosted on GitHub Pages. The repository is public.

## Replies

Always write replies to the user in ASD-STE100 Simplified Technical English. Use the `asd-ste100` skill. If it is not installed, get it from [danyuchn/asd-ste100-skill](https://github.com/danyuchn/asd-ste100-skill) and read it before you install it. Without the skill, apply these rules: active voice, simple tenses, one idea in each sentence, no more than 20 words in an instruction and 25 in a description, no semicolons, and one word for one meaning.

## Commands

| Command                | Result                                                           |
| ---------------------- | ---------------------------------------------------------------- |
| `npm run dev`          | Local server, with drafts                                        |
| `npm run build`        | Builds the site to `dist/`                                       |
| `npm run preview`      | Serves the built site on port 4321, or the next free port        |
| `npm run lint`         | oxlint, warnings fail                                            |
| `npm run check`        | Type check (`astro check`)                                       |
| `npm run test`         | Unit tests (Vitest, `tests/unit/`)                               |
| `npm run test:e2e`     | Builds, then Playwright on every built page: parts, axe, policy  |
| `npm run test:secrets` | Tests the secret check itself, with fake values                  |
| `npm run lighthouse`   | Builds, serves, then Unlighthouse on every page; needs 100       |
| `npm run secrets`      | Secret check over the whole git history and all tracked files    |
| `npm run secrets:dist` | Secret check over the built site                                 |
| `npm run audit`        | `npm audit`, any finding fails                                   |
| `npm run verify`       | lint, check, all tests, build, secret check of `dist/`           |

Run `npm run verify` before you say a change is done. When a page, style, script, image or font changed, also run `npm run lighthouse`. It serves the site itself; start no server for it. The full scan takes about ten seconds a page, so run it in the background. While you work on one fault, scan only the pages you changed: `npm run lighthouse -- /blog/a-post/`.

When a coding agent runs `astro dev` or `astro preview`, Astro starts the server in the background and returns at once. Check it with `npx astro preview status` and stop it with `npx astro preview stop` when you finish. Those two commands do not know a server started with `--ignore-lock`, as the browser tests (port 4329), the Lighthouse scan (port 4331) and the agents start theirs: stop such a server by its process id. Always measure and test the built site (`preview`), never `dev`.

## Non-negotiable goals

1. **Performance**: every page scores 100 in all four Lighthouse categories.
2. **Accessibility**: WCAG 2.1 AA. A failure is a defect.
3. **AEO**: every page carries valid JSON-LD; every post opens with a summary; markup is semantic.
4. **Security**: no secret may enter a commit; no script or font from another origin; the Content Security Policy stays strict. One outside service is allowed: GoatCounter counts page views, without cookies. Its script is served from this site (`public/count.js`), and the policy lets a page send its count to the one address in `SITE.counter` and nowhere else.
5. **Current packages**: use the latest version of every package. One exception: a release less than 7 days old waits, unless it fixes a vulnerability. Dependabot applies the same wait, so that a hijacked release can be found first. When a peer limit blocks the latest, record it in `TODO.md`. To install by hand within the rule, give npm the date of 7 days ago, for example `npm install <package> --before=2026-12-23` on 30 December. It then picks only releases that old, for the package and for everything it pulls in.

## Conventions

- Astro components with plain CSS in the component's `<style>` tag. Class names follow BEM: `block__element--modifier`.
- Design tokens (colour, type, space, motion) live in `src/styles/global.css`. Use a token; do not hard-code a value a token covers.
- TypeScript strict. No `any`.
- No UI framework and no animation library. Ship client JavaScript only when CSS and build-time code cannot do the job.
- Page transitions use the browser's cross-document View Transitions in CSS. Do not add `<ClientRouter />`: it does not work with Astro's `security.csp`.
- Images go in `src/assets/` and render through `astro:assets`. Downscale before committing; nothing over 400 KB. The commit hook refuses an image that holds metadata, which can include a location. Remove it with `node scripts/strip-image-metadata.mjs <file>`, then stage the file again. The script encodes the file again in place, so the original must be kept somewhere outside the repository first. An SVG is the exception: remove its `<metadata>` element and its editor attributes (`inkscape:`, `sodipodi:`) by hand.
- Content is Markdown in `src/content/`, with schemas in `src/content.config.ts`. `draft: true` keeps an entry out of the build.
- Site-wide facts (name, links, navigation) live in `src/consts.ts`.
- Comments say why, not what.
- Write for readers in plain English: short sentences, active voice.

## Secrets

- Never write a real key, token, password or private address into any file, test, example or commit message. Use obvious fakes such as `example-token`.
- `.githooks/pre-commit` runs `scripts/check-secrets.sh staged`, `.githooks/commit-msg` checks the commit message, and `.githooks/pre-push` runs the check over the whole history. Never pass `--no-verify`, and never add a `.gitleaksignore` file: an exception is a narrow allowlist in `.gitleaks.toml`.
- When you change `scripts/check-secrets.sh` or `.gitleaks.toml`, add a case to `scripts/test-check-secrets.sh` and run `npm run test:secrets`.
- `temp/`, `temp-skills/` and `blog-topics/` are working material and git-ignored. Never copy from them into the repository without reading what you copy; never commit them.
- If you find a committed secret: stop and tell the owner at once. The owner rotates it first; removing it from git does not make it safe. Do not rewrite history and do not force-push unless the owner asks.

## Subagents

Project agents are in `.claude/agents/`. Each takes `audit` (report only, the default) or `fix` in its prompt. If a skill names a file or token that does not exist, the skill or the code is out of date: report it.

| Agent           | Use it for                                                    |
| --------------- | ------------------------------------------------------------- |
| `code-quality`  | Correctness, simplicity and conventions of changed code       |
| `performance`   | Lighthouse 100, image and font optimisation, lazy loading     |
| `accessibility` | WCAG 2.1 AA, semantics, ARIA, keyboard, contrast, motion      |
| `design-ux`     | Visual design, Gestalt principles, brand identity             |
| `security`      | Secrets, CSP, dependencies, workflows, what `dist/` publishes |
| `test-engineer` | Unit, end-to-end, accessibility and structured-data tests     |
| `aeo-content`   | JSON-LD, metadata, summaries, sitemap, feeds, internal links  |

After a change to pages or components:

1. Run `npm run verify` yourself. It leaves a fresh `dist/`.
2. Run `code-quality`, `accessibility` and `security` in parallel in audit mode. Tell each one that the site is already built: a build empties `dist/` while the others read it.
3. Run `performance` on its own, in audit mode. Other work on the machine lowers its scores.
4. Fix what they find, then run `npm run verify` again.

Any agent that runs beside another gets the note that the site is already built. `test-engineer` and `performance` build the site themselves, so each runs alone. Never run two agents in `fix` mode at once. Skills they load are in `.claude/skills/`; their sources and licences are in `.claude/skills/SOURCES.md`.

## Git

- Work on a branch; never commit to `main`.
- One draft pull request per phase of work.
- Open tasks for the owner go in `TODO.md`.
