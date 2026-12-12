import { siteDescription, siteName, siteTitle } from "./site-metadata";

const defaultSiteUrl = "https://bare-necessities.studio";

// GitHub Pages reports base_url as http:// even though the site serves over
// HTTPS. Canonicals and the sitemap must use https or Google indexes the
// wrong scheme.
function normalizeSiteUrl(url: string) {
  const https = url.replace(/^http:\/\//, "https://");
  return https.endsWith("/") ? https.slice(0, -1) : https;
}

export const siteConfig = {
  name: siteName,
  title: siteTitle,
  description: siteDescription,
  url: normalizeSiteUrl(process.env.PAGES_BASE_URL ?? defaultSiteUrl),
} as const;

export const siteUrl = new URL(siteConfig.url);
