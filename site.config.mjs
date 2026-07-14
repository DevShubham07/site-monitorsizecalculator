/**
 * Single source of truth for site identity.
 * `automation/new-site.mjs` rewrites ONLY this file (plus package.json name
 * and vercel.json host) when scaffolding a new site — pages, layouts and
 * components all read from here, so no other file contains identity strings.
 */
export const SITE = {
  /** Human-readable site/tool name (used in <title>, header, footer, schema). */
  name: "Monitor Size Calculator",
  /** Bare domain, no protocol, no trailing slash. */
  domain: "monitorsizecalculator.com",
  /** Main SEO keyword this site targets. */
  keyword: "screen size calculator",
  /** One-sentence description (meta description fallback; ≤160 chars). */
  description:
    "Free monitor size calculator: enter diagonal and aspect ratio to get exact width, height, area and PPI in inches and cm, plus a monitor size comparison table.",
  /** Vercel project slug — used by vercel.json host-scoped noindex rule. */
  vercelSlug: "site-monitorsizecalculator",
  /** Contact email shown on /contact and /privacy. */
  contactEmail: "info.softsolutionsai@gmail.com",
  /** Copyright/legal entity name for footer + legal pages. */
  legalName: "Monitor Size Calculator",
};

export const SITE_URL = `https://${SITE.domain}`;
