import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders } from "astro/config";
import { SITE } from "./src/consts";

// The one outside address a page may talk to: where page views are counted.
const counter = new URL(SITE.counter).origin;

export default defineConfig({
  site: "https://www.seeingisbeliev.ing",
  integrations: [sitemap()],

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
        // The counter sends a beacon (connect-src). When the browser refuses
        // a beacon it falls back to a one-pixel image (img-src).
        `img-src 'self' data: ${counter}`,
        "font-src 'self'",
        `connect-src 'self' ${counter}`,
        "manifest-src 'self'",
        "base-uri 'self'",
        "form-action 'none'",
      ],
    },
  },

  markdown: {
    // Why Prism and not Shiki: Shiki colours code with inline styles, which
    // the Content Security Policy forbids. Prism uses classes; the theme is
    // in src/styles/code.css.
    syntaxHighlight: "prism",
  },

  // Fetch a page when its link is hovered or focused, so the view transition
  // starts at once.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
});
