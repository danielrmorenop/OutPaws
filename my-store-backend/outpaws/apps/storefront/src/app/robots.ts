import type { MetadataRoute } from "next"

/**
 * P4.3b — site-wide robots.txt. The store is NOT to be indexed before
 * go-live: everything is disallowed (and every page is noindex — see the
 * root layout's `robots` metadata) unless indexing is explicitly enabled.
 *
 * NEXT_PUBLIC_* values are inlined at build time, so this is deterministic
 * and hydration-safe: set `NEXT_PUBLIC_ALLOW_INDEXING=true` in the
 * environment and rebuild to switch the whole site (and this file) to
 * "allow".
 */
const allowIndexing = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true"

export default function robots(): MetadataRoute.Robots {
  return allowIndexing
    ? {
        rules: { userAgent: "*", allow: "/" },
      }
    : {
        rules: { userAgent: "*", disallow: "/" },
      }
}