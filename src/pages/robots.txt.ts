import type { APIRoute } from "astro";
import { SITE } from "../consts";
import { robotsTxt } from "../lib/robots";

// Why: placeholder text must not be indexed. Until SITE.launched is true,
// every crawler is turned away. See TODO.md.
export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error("Set `site` in astro.config.mjs: robots.txt needs it for the sitemap address.");
  return new Response(robotsTxt(SITE.launched, site), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
