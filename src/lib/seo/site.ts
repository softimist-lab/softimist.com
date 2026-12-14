/**
 * Where this site lives, as far as a crawler is concerned.
 *
 * A canonical tag, an og:url and every URL in the sitemap have to be absolute,
 * and they all have to name the SAME host. softimist.com currently answers on
 * two hosts: the apex and `www`, both HTTP 200, neither redirecting to the
 * other. The apex is the one this file treats as real, so everything generated
 * here agrees even while the duplicate host is still reachable.
 *
 * `VITE_SITE_URL` overrides it, which is what a preview deployment should set.
 * Getting this wrong is silent: the page renders, the tags are all present, and
 * every one of them points somewhere nobody can reach.
 */

import { socialLinks } from '#/data/footer'

const CONFIGURED = (import.meta.env.VITE_SITE_URL ?? '').trim().replace(/\/+$/, '')

export const SITE_ORIGIN = CONFIGURED || 'https://softimist.com'

/** The short name a crawler shows beside a result and a share card titles with. */
export const SITE_NAME = 'Softimist'

/** The registered entity that publishes the site, for schema.org. */
export const ORGANISATION_NAME = 'Softimist Limited'

/** Absolute, from a path that starts with a slash. Passes a full URL through. */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path
  return `${SITE_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`
}

/**
 * The card a link to this site unfurls as, where a page has no picture of its
 * own. 1200x630 is the size every reader of these tags crops to.
 */
export const SOCIAL_IMAGE = '/og/softimist.png'
export const SOCIAL_IMAGE_SIZE = { width: 1200, height: 630 }

/**
 * The accounts the footer already links to, and nothing else.
 *
 * `sameAs` is a claim of ownership. A profile URL the page itself does not link
 * to is a claim nothing backs up, so this reads the footer's own list rather
 * than keeping a second copy that can drift away from it.
 */
export const SOCIAL_PROFILES = socialLinks.map((link) => link.href)

/**
 * Whether this deployment may be indexed.
 *
 * Defaults to yes, because the two failure modes are not symmetrical. A preview
 * box that gets indexed is duplicate content, fixed in an afternoon. A
 * production site quietly disallowed is invisible, and nobody notices for a
 * month because every page looks right.
 *
 * vite.config.ts turns a Vercel preview build into `VITE_SEO_NOINDEX=1`, so
 * branch deployments mark themselves rather than waiting for somebody to
 * remember. Setting the variable in Vercel's own Preview environment does the
 * same thing and belongs there too: the two agree, and either alone is enough.
 *
 * Read through `import.meta.env` deliberately. A `define` constant was tried
 * and reverted: defines are not substituted in the SSR transform, so it
 * resolved on the client and threw a ReferenceError the moment a page was
 * rendered on the server.
 */
export const IS_INDEXABLE = String(import.meta.env.VITE_SEO_NOINDEX ?? '').trim() !== '1'
