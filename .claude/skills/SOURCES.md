# Sources for the skills in this folder

Every skill here was written for this repository. No upstream file was copied whole. Ideas, checklists and a few short rule lists were taken from the sources below and rewritten for this stack (Astro 7 static, plain CSS with BEM, no UI framework). Statements about Astro were checked against the installed package (`astro` 7.5.5) and statements about Unlighthouse against version 0.20.0.

The upstream material was treated as untrusted input. Nothing in it that tells an agent to call an outside service, run a bundled script, fetch a remote skill or keep something from the user was carried over.

## Per skill

| Skill | Informed by | Licence | What changed |
| --- | --- | --- | --- |
| `astro-conventions` | (1) `instructions/astro.instructions.md`; installed `astro` types and components; this repo's own source | MIT (1) | Kept the content collection and component conventions. Removed islands, framework components, Tailwind, Sass, server islands, actions, sessions, SSR and API routes. Replaced the `<ClientRouter />` advice with native CSS view transitions, because the installed types say `<ClientRouter />` and Shiki do not work with `security.csp`. Added the BEM, token, fonts API, image and CSP rules of this repo. |
| `code-standards` | (2) `skills/code-standards/SKILL.md` | MIT (2) | Kept the step order (orient, baseline, smallest change, test, verify, self-review), the no-mass-reformat rule and the no-progress guard. Replaced generic commands with this repo's npm scripts. Replaced the auth, token and lock tripwires with ones for a static site. Removed the `tasks/` files convention. |
| `web-performance` | (3) `skills/performance`, `skills/core-web-vitals` and their references; (1) `instructions/performance-optimization.instructions.md`, `agents/frontend-performance-investigator.agent.md`; (6) `improve-animations/RULES.md`; Unlighthouse 0.20.0 type definitions | MIT (3), MIT (1), MIT (6) | Kept the metric thresholds, the measure-first workflow and the cause tables for LCP, CLS and INP. Set tighter budgets for a static blog. Removed React, Next.js, Vue, hydration, bundling, service worker, RUM, CrUX and third-party script material, and all Chrome DevTools MCP instructions. Wrote the Unlighthouse section from its own types and CLI. |
| `accessibility-wcag-aa` | (3) `skills/accessibility` and references; (1) `instructions/a11y.instructions.md`, `agents/accessibility.agent.md`, `agents/accessibility-runtime-tester.agent.md`, `instructions/markdown-accessibility.instructions.md`; WCAG 2.1 (W3C) | MIT (3), MIT (1) | Scoped to WCAG 2.1 AA and marked where the upstream text describes 2.2 rules. Removed forms, media, SPA route changes, modals, React, Angular and Vue sections and legal commentary. Added this site's skip link, focus ring, view transition and logo motion rules, and a criterion map for a site with no forms or media. |
| `ui-ux-gestalt` | Written from general design knowledge (Gestalt principles are public domain); (4) `reference/layout.md`, `typeset.md`, `craft-floor.md`; (5) `skills/frontend-design/SKILL.md`; (1) `skills/web-design-reviewer/references/visual-checklist.md`, `agents/gem-designer.agent.md`; an `anti-ui-slop` skill's playbooks, which are a repackaging of (4) | Apache-2.0 (4), Apache-2.0 (5), MIT (1) | The eight principles, their web examples and check questions are new. Took the squint test, the spacing and measure numbers, the state list and the list of generic defaults, reworded. Removed all tooling commands, native app guidance and the reference-retrieval service of anti-ui-slop. |
| `frontend-design` | (5) `skills/frontend-design/SKILL.md`; (4) `reference/typeset.md`, `craft-floor.md`; (6) `improve-animations/RULES.md`; (7) `references/svg-construction.md`, `testing-checklist.md`; (1) `skills/premium-frontend-ui/SKILL.md` | Apache-2.0 (5), Apache-2.0 (4), MIT (6), MIT (7), MIT (1) | Kept the plan-then-critique method, the restraint rule, the easing and duration rules and the SVG construction and test rules. From premium-frontend-ui kept only the transform/opacity, pointer-type and reduced-motion guards; rejected its preloaders, scroll hijacking, custom cursors, split text and GSAP, Lenis and Framer Motion advice. The pointer-following example and the SVG animation section are new. Removed bundled scripts, logo libraries, print and brand-book delivery. |
| `security-static-site` | (3) `skills/best-practices/references/SECURITY.md`; (1) `instructions/security-and-owasp.instructions.md` (secrets, headers, dependencies sections), `skills/secret-scanning`, `skills/dependabot`; installed `astro` CSP types; this repo's workflow, hook and Dependabot files | MIT (3), MIT (1) | Wrote a threat model for a site with no server. Kept CSP, SRI, referrer, dependency and secret hygiene rules. Removed injection, authentication, authorisation, session, CORS, LLM and server header material. Left out the instructions for bypassing GitHub push protection and for installing a scanning plugin and MCP toolset. Added the limits of a meta-tag policy on GitHub Pages and the build output audit. |
| `testing-playwright` | (1) `instructions/playwright-typescript.instructions.md`, `instructions/nodejs-javascript-vitest.instructions.md`; (2) `skills/write-blog/reference/seo.md` (the list of machine-readable output to verify) | MIT (1), MIT (2) | Kept role-based locators, web-first assertions and the no-sleep rule. Removed the sample test that runs against an outside site. All specs (axe, JSON-LD, links, keyboard, reduced motion, CSP errors) are new and target the built site. |
| `aeo-structured-data` | (8) `skills/schema/SKILL.md`, `skills/ai-seo/SKILL.md`; (3) `skills/seo/SKILL.md` and `references/STRUCTURED-DATA.md`; Schema.org vocabulary | MIT (8), MIT (3) | Kept "schema matches visible content", the `@graph` pattern, the freshness rules, the crawler-purpose distinction and the caution about `llms.txt`. Removed brand monitoring, share-of-voice audits, third-party presence tactics, pricing files, the crawler probe script and all product, review and local business types. The id scheme, the typed helpers and the per-type reference for a personal site are new. |
| `blog-writing` | (2) `skills/write-blog/SKILL.md` and `reference/voice.md`, `craft.md`, `seo.md`; (2) `skills/orwell-writing/SKILL.md`; (1) `instructions/markdown-accessibility.instructions.md`; George Orwell, "Politics and the English Language" (six rules) | MIT (2), MIT (1) | Kept the lead and structure advice, the list of machine-sounding phrases and the plain-English rules. Removed the scanner script, keyword targeting, the social distribution steps, calls to other slash commands and the pointer to a remote skill marketplace. Added this repo's frontmatter, the summary-first rule, image and internal link rules and the placeholder rule. |

## Upstream works and notices

| No. | Work | Copyright and licence | Version used |
| --- | --- | --- | --- |
| 1 | [github/awesome-copilot](https://github.com/github/awesome-copilot) | Copyright GitHub, Inc. MIT License. | A copy of the `main` branch supplied by the site owner in December 2026. The commit was not recorded. |
| 2 | builder-essential-skills | Copyright (c) 2026 Tam Nguyen. MIT License. | A copy supplied by the site owner in December 2026. Its origin URL and commit were not recorded. |
| 3 | addyosmani/web-quality-skills | Copyright (c) 2026 Addy Osmani. MIT License. | Commit `afa8da942115f2961fdbfa80807ea0b232ff6c00` |
| 4 | pbakaus/impeccable | Apache License 2.0. Its NOTICE states that its iOS and Android references derive from ehmo/platform-design-skills (MIT); those files were not used. | Commit `98b3a9d307d5e2477bac5fba66b557c8728bf3ad` |
| 5 | anthropics/skills, `skills/frontend-design` | Apache License 2.0 (see the `LICENSE.txt` in that skill folder). | Commit `719bc4d770751e89b8937629f83a2f87bcdef070` |
| 6 | emilkowalski/skills | Copyright (c) 2026 Emil Kowalski. MIT License. | Commit `3ee2f065beba5b627beba0217d79d17b9c2a8423` |
| 7 | kaankiziltug/logo-design-skill | Copyright (c) 2026 kaankiziltug. MIT License. | Commit `9e92d677c1c4b971c13f492d62d81a3de7d27442` |
| 8 | coreyhaines31/marketingskills | Copyright (c) 2025 Corey Haines. MIT License. | Commit `47035bbd89c1b472dc54c011189d234d68e9c234` |

The MIT License asks that the copyright notice and the permission notice stay with copies or substantial portions of the work. The Apache License 2.0 asks that redistributed or derivative works keep the licence, state significant changes and carry any NOTICE text. The skills here are rewritten and do not reproduce substantial portions, but the notices above are kept so that the origin of each idea is on record. The "What changed" column is the statement of changes.

Licence texts: <https://opensource.org/license/mit> and <https://www.apache.org/licenses/LICENSE-2.0>.

## Reviewed and not used

| Item | Reason |
| --- | --- |
| A design skill set built around another company's brand | Not ours to use. |
| `anti-ui-slop` (service parts) | Built around a paid reference service and MCP tools. Its reference policy tells the agent not to tell the user when retrieval fails and to hide implementation details. Its frontmatter says MIT while its LICENSE file is Apache-2.0. Only the ideas it shares with (4) were used. |
| `marketing-skills-pack` | Its `aeo-check` scrapes answer engines for brand share of voice, which is a marketing audit, not structured data. No formal licence. The rest is B2B marketing. |
| `ai-prompt-engineering-safety-review`, `ai-team-orchestration`, `grill-me` | Not about building this site. |
| (1) `skills/image-manipulation-image-magick` | Astro's image pipeline does this at build time. |
| (1) `instructions/html-css-style-color-guide.instructions.md` | Fixed colour bans that conflict with a designed identity. |
| (1) `agents/se-ux-ui-designer.agent.md` | Product research and Figma handoff for app flows. |
| (1) `skills/security-review`, `agents/se-security-reviewer.agent.md` | Written for server applications: injection, authentication, LLM risks. None applies to static files. |
| (1) `skills/webapp-testing`, `agents/playwright-tester.agent.md` | Basic browser snippets and a workflow that depends on a Playwright MCP server. |
| (1) `skills/test-gap-audit` | A repository-wide audit workflow with a bundled Python script. Too heavy for a site of this size. |
| (2) `skills/run-smoke-tests` | Agent-driven product walkthroughs for apps with onboarding flows. |
| vercel-labs/agent-skills | No licence file at repository level. |
| Gestalt, AEO and static-site CSP skills on GitHub | No established, well-maintained source found. Written from first principles. |
