---
name: security-static-site
description: Threat model and security checklist for this static site on GitHub Pages. Content Security Policy through Astro, external links, dependencies, GitHub Actions, secret hygiene and build output audits. Use when you change astro.config.mjs, the layout head, a workflow, a git hook, package.json or the lockfile, when you add a script or an outside resource, or when you review a change for security.
---

# Security for a static site

The site is static files on GitHub Pages. There is no server code, no database, no login and no form. That removes most web attacks. What is left is below.

## Threat model

| Threat | How it could happen here | Control |
| --- | --- | --- |
| Secret pushed to a public repo | A token in a commit, a config file or a test | gitleaks in the pre-commit hook and in CI; `.env` ignored; rotate on leak |
| Malicious or hijacked dependency | A new package, a compromised update, an install script | Lockfile, `npm ci`, Dependabot with a cooldown, review of every new dependency |
| Workflow compromise | A mutable action tag, wide token permissions, untrusted pull request code | Actions pinned to a commit SHA, least permissions, no `pull_request_target` |
| Script injection in a page | A third-party script, or unescaped content in `set:html` | No scripts from another origin, Content Security Policy, escaped JSON-LD |
| Private data in the build | Drafts, source maps, `.env`, photo metadata, notes | Audit of `dist/` in CI |
| Leak to other sites through links | Referrer and opener on outbound links | `rel="noopener noreferrer"`, referrer policy |

## Content Security Policy

GitHub Pages cannot send response headers, so the policy is a `<meta>` tag written by Astro's `security.csp`. Astro adds `script-src` and `style-src` with a hash for every script and style it builds. The policy is in `astro.config.mjs`; read it there. Its shape:

```js
// astro.config.mjs
security: {
  csp: {
    directives: [
      "default-src 'self'",
      "object-src 'none'",
      "img-src 'self'",
      "font-src 'self'",
      `connect-src 'self' ${SITE.counter}`,   // the one address counts go to
      "manifest-src 'self'",
      "base-uri 'self'",
      "form-action 'none'",
    ],
  },
},
```

Check any option you add against `node_modules/astro/dist/types/public/config.d.ts`.

Rules:

- Never add `'unsafe-inline'` or `'unsafe-eval'`. Astro stops writing hashes for a directive that has `'unsafe-inline'`, which removes the protection.
- No inline event handlers and no `style=""` attributes. The policy blocks both.
- No outside origin in any directive. If one is ever needed, name the exact origin and write the reason next to it.
- The policy is off in `npm run dev`. `npm run test:e2e` builds the site and checks every page: the policy tag is there, it holds no `unsafe-inline` or `unsafe-eval`, and the console shows no error, which is how a violation appears.
- After a build, read the tag in `dist/index.html` and confirm it holds what you expect.

What a `<meta>` policy cannot do. These are accepted limits of GitHub Pages; record them, do not pretend to solve them:

| Missing | Effect | Note |
| --- | --- | --- |
| `frame-ancestors` | Browsers ignore it in a meta tag, so another site can frame ours | Low risk: the site has no login and no actions to hijack |
| `report-uri`, `report-to`, report-only mode | No violation reports | Catch violations in tests |
| `sandbox` | Ignored in a meta tag | Not needed |
| `Strict-Transport-Security` | Cannot be set | Turn on "Enforce HTTPS" in the Pages settings. Some top-level domains are on the browser HSTS preload list as a whole; the owner can confirm whether ours is |
| `X-Content-Type-Options`, `Permissions-Policy` | Cannot be set | Use no powerful browser features |

A meta policy does not cover anything the browser loads before it parses the tag. Astro places the tag; check in `dist/` that no script or stylesheet comes before it in `<head>`.

A change to the policy may only make it stricter, unless the owner agrees to the reason. When a feature needs more, widen the one directive it needs, as little as possible, and test in preview.

## Links and referrers

```html
<meta name="referrer" content="strict-origin-when-cross-origin" />

<a href="https://github.com/example" rel="noopener noreferrer">GitHub</a>
<a href="https://www.linkedin.com/in/example" rel="me noopener noreferrer">LinkedIn</a>
```

- Every link to another origin carries `rel="noopener noreferrer"`. Profile links that prove identity add `me`.
- Prefer to open links in the same tab. `target="_blank"` is also an accessibility cost.
- Links written in Markdown need the same `rel`. Add it with a rehype plugin in `astro.config.mjs` or a small custom one; test that it is present in `dist/`.
- All URLs are `https:`. No protocol-relative URLs.

## No third-party resources

No tag manager, font CDN, embed, widget or remote image. Self-host everything.

One outside service is allowed, by the owner's decision: GoatCounter counts page views, without cookies.

- The script is GoatCounter's `count.js`, copied to `public/count.js` and served from this site. No code from another origin runs on a page. `tests/unit/counter-script.test.ts` pins the copy by its hash, so a change to it is a decision.
- `SITE.counter` holds the address the counts go to. The policy allows that one address, path included, in `connect-src` (the beacon), and nothing else. The script's fallback for a browser without beacons is an image; `img-src` does not allow it, so a reader who turned beacons off is not counted another way. `tests/e2e/site.spec.ts` checks the whole policy and that a page load makes no request to another site.
- The layout renders the script only in a build (`import.meta.env.PROD`). `npm run dev` shows drafts, and the script counts from any host that is not `localhost` or a private IPv4 address.
- The script sends the path, the title, the referrer and the query string of the page. Do not put anything private in a query string of a link to this site.
- A link written in Markdown gets `rel="noopener noreferrer"` from the plugin in `src/lib/outside-links.ts`. A link in a component, or one written as raw HTML in a post, must carry it itself. `tests/e2e/links.spec.ts` fails on any outside link without it.
- Do not add a second service or widen `connect-src` or `img-src` without the owner's word.

If a script from another origin is ever approved, pin it with Subresource Integrity and add its hash to the policy:

```html
<script src="https://cdn.example.com/lib@1.2.3/lib.js"
        integrity="sha384-BASE64HASH" crossorigin="anonymous"></script>
```

## Content safety

- `set:html` only takes content that we wrote and that is in the repo. Never a URL parameter, never fetched data.
- JSON-LD is built with `JSON.stringify`, then `<` is replaced by `\u003c`, so that a title holding `</script>` cannot close the block.
- No client code reads `location`, `document.referrer` or `postMessage` and writes it into the page.

## Dependencies

- `package-lock.json` is committed. CI installs with `npm ci`.
- Keep packages current. `.github/dependabot.yml` opens weekly updates with a 7-day cooldown, so a hijacked release has time to be found. Merge them promptly. When you add or update a package by hand, goal 5 in `CLAUDE.md` gives the rule for the version.
- Run `npm run audit`. It fails on a finding of any severity, and CI runs it on every pull request, so every finding must be fixed: update the package, or pin a patched version under `overrides` in `package.json` and record it in `TODO.md`. Do not lower the level.
- Before you add a package: is it needed, who maintains it, when was it last released, what does it install, does it run an install script? Check the name letter by letter against the official docs.
- Use `npx` only for packages in `package.json`. A bare `npx some-name` downloads and runs whatever owns that name.

## GitHub Actions

The workflow in `.github/workflows/site.yml` already follows these. Keep them true.

- Every `uses:` is pinned to a full commit SHA with the version in a comment.
- Top-level `permissions: contents: read`. A job gets more only where it needs it (`pages: write`, `id-token: write` on deploy).
- `persist-credentials: false` on checkout.
- No `pull_request_target`. No `${{ github.event.* }}` text inside a `run:` line; pass it through `env:`.
- No secrets are needed to build. If a step ever needs one, it does not run on pull requests from forks.
- Deploy only from `main`. A push to `main` skips `e2e` and `lighthouse`, so the "Protect main" ruleset must require all four check jobs on an up-to-date branch.

## Secrets

- The repo is public. Treat every pushed commit as published for good.
- `.env` and `.env.*` are ignored. Only `.env.example` with fake values may be committed.
- A static build embeds every value it uses. There is no safe secret in this build; do not add one.
- `scripts/check-secrets.sh` is the one secret check. It refuses files that hold secrets by their name (`.env`, private keys, `.npmrc`), refuses an image that still holds metadata, and runs gitleaks with the rules in `.gitleaks.toml`. Use it through these commands, not gitleaks by hand, which would skip the checks of file names and images, and in `dist/` the project's rules too:

```sh
npm run secrets          # whole history; the pre-push hook and CI run it
npm run secrets:dist     # the build output
npm run test:secrets     # proves the check still blocks what it should
```

- The pre-commit hook runs the same script on staged changes, and the commit-msg hook on the commit message. Never use `--no-verify`.
- Limits to know: the staged check skips a file that git treats as binary (the history check reads it), and gitleaks' defaults skip lock files. Read such a file yourself before it is committed.
- When you change the script or `.gitleaks.toml`, add a case to `scripts/test-check-secrets.sh`.
- A false alarm goes in `.gitleaks.toml` as a narrow allowlist with a comment. Never allowlist a whole folder.
- Do not paste tokens, keys or private addresses into code, tests, commit messages, pull request text or agent output.

If a secret leaks, follow [reference/secret-leak-response.md](reference/secret-leak-response.md). In short: stop and tell the owner; the owner rotates the secret first, and only then cleans up.

## Audit the build output

Run after `npm run build`. Each command must print nothing. One known exception: a post that discusses `localhost` in its text will show in the last check; confirm that the match is prose and not a link or an asset URL.

```sh
find dist -name "*.map"                                  # source maps
find dist -name ".env*" -o -name "*.pem" -o -name "*.key" # secret files
find dist -name ".DS_Store" -o -name "*.md" -o -name "*.psd" # stray files
grep -rIl "draft: true" src/content | while read -r f; do
  id=$(basename "$f" .md); find dist -path "*/$id/*" -name index.html
done                                                     # drafts in the build
grep -rIlE "localhost|127\.0\.0\.1" dist --include="*.html" # dev URLs
```

Also check by hand:

- Photos go through `astro:assets`, which re-encodes them. A photo in `public/` keeps its EXIF data, which can include a location. The source file in the repository is public too: strip it with `node scripts/strip-image-metadata.mjs <file>` before you commit, then stage it again. The script encodes the file again in place, so the original must be kept outside the repository first. The commit hook refuses an image that holds EXIF, XMP, IPTC or PNG text data, and an SVG that holds a drawing program's metadata.
- `dist/` holds no folder you do not recognise.
- `robots.txt` (built by `src/pages/robots.txt.ts`) and the sitemap list only pages that are meant to be public.

## Review output

For each finding give: file and line, the threat from the table, how it could be used, and the smallest fix. Say which checks you ran and which you could not. Do not report a risk that the threat model rules out (SQL injection, CSRF, session theft) for a site with no server.
