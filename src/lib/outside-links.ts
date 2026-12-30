// A Markdown plugin for the posts. A link written in Markdown that goes to
// another site gets rel="noopener noreferrer", as every such link in a
// component has: the other site is not told which page the reader came from.
// Markdown has no way to write `rel`, so the build adds it.
// A link written as raw HTML in a post (<a href="…">) does not pass through
// here and must carry its own `rel`. tests/e2e/links.spec.ts fails on any
// outside link without one.

import type { SatteriProcessorOptions } from "@astrojs/markdown-satteri";

/** True for a web address on another origin than `site`, however it is written. */
export function isOutside(href: string, site: string): boolean {
  // Resolved against the site, so "//other.example/page" counts too.
  const url = URL.parse(href, site);
  return url !== null && /^https?:$/.test(url.protocol) && url.origin !== new URL(site).origin;
}

type Plugin = NonNullable<SatteriProcessorOptions["hastPlugins"]>[number];

export function outsideLinks(site: string) {
  return {
    name: "outside-links",
    element: {
      filter: ["a"],
      visit(node, context) {
        const href = node.properties?.href;
        if (typeof href === "string" && isOutside(href, site)) {
          context.setProperty(node, "rel", "noopener noreferrer");
        }
      },
    },
  } satisfies Plugin;
}
