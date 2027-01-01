# To do

Tasks that need the site owner. Remove a line when it is done.

## Before launch

- [ ] **Email address**: the footer uses the placeholder `hello@example.com`. Set the real address in `src/consts.ts` when you have chosen one. It will stand on every page in plain text, where address harvesters find it: use an address made for the site, not a private one.
- [ ] **Placeholder text**: every post and project in `src/content/` is a placeholder that I wrote from your LinkedIn profile, and so are the introduction in `src/consts.ts` and parts of `src/data/about.ts`. Replace each passage with your own words, or set `draft: true` on a post you do not want published. Search for `Placeholder`.
- [ ] **Open the site to crawlers**: set `launched: true` in `src/consts.ts`. Until then `robots.txt` turns every crawler away.
- [ ] **Recommendations**: the About page quotes colleagues by name (`src/data/about.ts`). Ask each person if they agree to be quoted on your site.
- [ ] **Certificate links**: the LinkedIn export lists the links without saying which certificate each belongs to. Only the A/B testing certificate is linked on the About page; the other links need a LinkedIn login to check. Add each one in `src/data/about.ts` once you have matched it.
- [ ] **Client names**: confirm that each agency lets you name its clients in a public portfolio.
- [ ] **Facts about your employer**: the About page, one project and three posts give figures and tools from your work at Famly (`src/data/about.ts`, `src/content/projects/famly-webflow-to-astro.md` and the posts on the Webflow move, Semrush and the JavaScript bundle). Confirm with Famly that these may be public.

## Repository settings (GitHub, needs the owner)

- [ ] **Secret scanning and push protection**: both are off. Turn them on under Settings > Advanced Security. They stop a secret at push time even if the local hook was skipped.
- [ ] **Dependabot security updates**: off. Turn on under Settings > Advanced Security.
- [ ] **Branch protection for `main`**: require the `secrets`, `build`, `e2e` and `lighthouse` checks to pass before merge.
- [ ] **Enforce HTTPS**: check that Settings > Pages > Enforce HTTPS is on.
- [ ] **Verify the custom domain**: under your account's Settings > Pages, add `seeingisbeliev.ing` as a verified domain. Then nobody else can attach the domain to their own Pages site if this repository is ever renamed or its Pages site is turned off.

## Known limits

- [ ] **TypeScript 7**: `@astrojs/check` 0.9.12 accepts TypeScript 5 or 6 only, so the project stays on 6.0.3. Move to 7 when the checker supports it.
- [ ] **Package overrides**: `package.json` forces patched versions of `css-select`, `css-what`, `domutils` and `esbuild`, because Astro's own dependencies still ask for vulnerable ones. Remove each override when `npm audit` passes without it. It also forces `glob` 15.0.14, the first version with both fixes, because Lighthouse's copy of Sentry still asks for version 14. It is an exact version so that an install does not take a release less than 7 days old.
- [ ] **Security headers**: GitHub Pages cannot send HTTP headers. The Content Security Policy is set in a `<meta>` tag, which cannot express `frame-ancestors`, HSTS or reporting. To close that gap, put Cloudflare in front of the site or move hosting.

## Later

- [ ] Screenshots for project pages (only ones you have the right to show).
- [ ] **Pictures**: each post shows the drawn cover of its category (`scripts/make-covers.mjs` draws them). Give a post its own picture with `cover` and `coverAlt` in its front matter. The social card (`public/social-card.png`) comes from the same script.
- [ ] **Screen reader pass**: agents check the accessibility tree, not a real screen reader. Go through one page of each type with VoiceOver and Safari.
- [ ] **Page counter**: GoatCounter counts page views (`SITE.counter` in `src/consts.ts`). After the first deploy, open the GoatCounter dashboard and check that views arrive. To leave your own visits out, open the site once with `#toggle-goatcounter` at the end of the address.
- [ ] Decide whether the site should say that it counts page views. GoatCounter sets no cookie and stores no personal data, so no consent banner is needed; a line in the footer or on the About page would still be fair to readers. What a count holds: the path and title of the page, the page the reader came from, and the query string of the address (so a campaign or click id in a link to the site reaches GoatCounter).
- [ ] **Page counter upkeep**: `public/count.js` is a fixed copy of GoatCounter's script. Twice a year, compare it with <https://gc.zgo.at/count.js>; to take a new one, replace the file and the hash in `tests/unit/counter-script.test.ts`. Keep the GoatCounter dashboard private and turn on two-step login. If you ever close the GoatCounter account, first remove the script tag from `src/layouts/BaseLayout.astro`: another person could claim the code and receive every count.
- [ ] **Case-study pictures**: the eleven case studies share one drawn cover. A real picture of each project would say more.
- [ ] **Certificate dates**: the About page marks a certificate as expired when the site is built, not when it is read. Build the site again after a certificate runs out.
