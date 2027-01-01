import { readFileSync } from "node:fs";
import { satteri } from "@astrojs/markdown-satteri";
import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders } from "astro/config";
import { SITE } from "./src/consts";
import { outsideLinks } from "./src/lib/outside-links";
import { isNoindex, lastModified } from "./src/lib/sitemap";

const site = "https://www.seeingisbeliev.ing";

// The sitemap is written after the pages, so it can read each one. This
// expects Astro's defaults: the site in dist/, each page as <path>/index.html.
const builtPage = (url) =>
  readFileSync(new URL(`./dist${new URL(url).pathname}index.html`, import.meta.url), "utf8");

export default defineConfig({
  site,
  integrations: [
    sitemap({
      // A page that keeps itself out of search results stays out of the
      // sitemap. A post gets the date it last changed.
      serialize(item) {
        try {
          const html = builtPage(item.url);
          return isNoindex(html) ? undefined : { ...item, lastmod: lastModified(html) };
        } catch (error) {
          // The integration only logs an error from here and then writes no
          // sitemap at all. A build without a sitemap must not pass.
          process.exitCode = 1;
          throw new Error(`The sitemap could not read the built page of ${item.url}.`, { cause: error });
        }
      },
    }),
  ],

  // Fonts are downloaded at build time and served from this site, so no
  // visitor ever talks to a font host.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: "Libre Baskerville",
      cssVariable: "--font-baskerville",
      weights: [400],
      styles: ["normal", "italic"],
      subsets: ["latin"],
      formats: ["woff2"],
      fallbacks: ["Baskerville", "Georgia", "serif"],
    },
  ],

  security: {
    // GitHub Pages cannot send headers, so the policy is a <meta> tag. Astro
    // adds a hash for each script and style it emits.
    csp: {
      directives: [
        "default-src 'self'",
        "object-src 'none'",
        "img-src 'self'",
        "font-src 'self'",
        // The one outside address a page may talk to: where page views are
        // counted. The counter sends a beacon there. Its fallback for a
        // browser without beacons is an image, which this policy refuses:
        // a reader who turned beacons off is not counted another way.
        `connect-src 'self' ${SITE.counter}`,
        "manifest-src 'self'",
        "base-uri 'self'",
        "form-action 'none'",
      ],
    },
  },

  markdown: {
    processor: satteri({ hastPlugins: [outsideLinks(site)] }),
    // Why Prism and not Shiki: Shiki colours code with inline styles, which
    // the Content Security Policy forbids. Prism uses classes; the theme is
    // in src/styles/prose.css.
    syntaxHighlight: "prism",
  },

  // Fetch a page when its link is hovered or focused, so the view transition
  // starts at once.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
});
