import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://www.seeingisbeliev.ing",
  integrations: [sitemap()],

  security: {
    // GitHub Pages cannot send headers, so the policy is a <meta> tag. Astro
    // adds a hash for each script and style it emits.
    csp: {
      directives: [
        "default-src 'self'",
        "object-src 'none'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "manifest-src 'self'",
        "base-uri 'self'",
        "form-action 'none'",
      ],
    },
  },

  markdown: {
    // Why Prism and not Shiki: Shiki colours code with inline styles, which
    // the Content Security Policy forbids. Prism uses classes.
    syntaxHighlight: "prism",
  },

  // Fetch a page when its link is hovered or focused, so the next page
  // opens at once.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
});
