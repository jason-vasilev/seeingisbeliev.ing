/** The text of robots.txt. Before launch every crawler is turned away. */
export function robotsTxt(launched: boolean, site: URL): string {
  const lines = launched
    ? ["User-agent: *", "Allow: /", "", `Sitemap: ${new URL("sitemap-index.xml", site)}`]
    : ["User-agent: *", "Disallow: /"];
  return `${lines.join("\n")}\n`;
}
