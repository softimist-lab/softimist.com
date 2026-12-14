import type { PageSeo } from './pages'
import {
  absoluteUrl,
  IS_INDEXABLE,
  SITE_NAME,
  SOCIAL_IMAGE,
  SOCIAL_IMAGE_SIZE,
} from './site'

/**
 * Everything a page puts in its head for a machine to read.
 *
 * None of it is visible on the page, which is exactly why it is built here from
 * a registry rather than typed into sixteen route files: a wrong canonical or a
 * description copied from a neighbouring page is found months later by somebody
 * wondering why the site does not come up.
 */

export type HeadMeta =
  | { title: string }
  | { name: string; content: string }
  | { property: string; content: string }
  | { 'script:ld+json': Record<string, unknown> }

export type HeadLink = { rel: string; href: string }

export type Head = { meta: Array<HeadMeta>; links: Array<HeadLink> }

/** The suffix a page name wears when there is room for one. */
const TITLE_SUFFIX = ` | ${SITE_NAME}`

/**
 * A title with the site name after it, unless that would push it past the
 * truncation point.
 *
 * A blog post or a job advert carries a title somebody wrote for a reader, and
 * some of those are already 60 characters. Appending a suffix regardless is how
 * a result ends up reading "How the IELTS Writing Band Is Decided | Sof…", which
 * spends the tail of the line on half a brand name.
 */
export function titleWithSuffix(title: string, cap = 65): string {
  return title.length + TITLE_SUFFIX.length <= cap ? title + TITLE_SUFFIX : title
}

type ShareOpts = {
  path: string
  title: string
  description: string
  /** `article` for a blog post, `website` for everything else. */
  type?: 'website' | 'article'
  /** The page's own picture, where it has one. Absolute or root-relative. */
  image?: string
  /** What that picture shows, for a reader who cannot see it. */
  imageAlt?: string
}

/**
 * Title, description, canonical, Open Graph and the Twitter card.
 *
 * The Twitter card does not depend on owning an account on X. Gating it on a
 * configured handle, which is the usual way this gets written, means a site
 * without one shares as a bare link everywhere that reads these tags, and X is
 * not the only thing that reads them.
 */
function shareHead(opts: ShareOpts): Head {
  const { path, title, description, type = 'website' } = opts
  const canonical = absoluteUrl(path)
  const ownImage = Boolean(opts.image)
  const image = absoluteUrl(opts.image ?? SOCIAL_IMAGE)
  const imageAlt = opts.imageAlt ?? title

  const meta: Array<HeadMeta> = [
    { title },
    { name: 'description', content: description },

    { property: 'og:type', content: type },
    { property: 'og:site_name', content: SITE_NAME },
    { property: 'og:title', content: title },
    { property: 'og:description', content: description },
    { property: 'og:url', content: canonical },
    { property: 'og:locale', content: 'en_US' },
    { property: 'og:image', content: image },
    { property: 'og:image:alt', content: imageAlt },

    { name: 'twitter:card', content: 'summary_large_image' },
    { name: 'twitter:title', content: title },
    { name: 'twitter:description', content: description },
    { name: 'twitter:image', content: image },
    { name: 'twitter:image:alt', content: imageAlt },
  ]

  // Width and height let a preview reserve the space before the file arrives,
  // and stop a messaging app falling back to the small square card. Claimed
  // only for the site's own card, whose size is known. A cover image is cut to
  // whatever size it was cut to, and claiming dimensions nobody measured would
  // be worse than claiming none.
  if (!ownImage) {
    meta.push(
      { property: 'og:image:width', content: String(SOCIAL_IMAGE_SIZE.width) },
      { property: 'og:image:height', content: String(SOCIAL_IMAGE_SIZE.height) },
    )
  }

  // robots.txt stops a well-behaved crawler fetching a page. `noindex` is what
  // removes it from the index if one already has, and the two failures are
  // different: a page linked from somewhere else gets fetched whatever
  // robots.txt says.
  if (!IS_INDEXABLE) {
    meta.push({ name: 'robots', content: 'noindex, nofollow' })
  }

  return { meta, links: [{ rel: 'canonical', href: canonical }] }
}

/** One of the fixed pages, straight from the registry. */
export function pageHead(page: PageSeo): Head {
  return shareHead({
    path: page.path,
    title: page.title,
    description: page.description,
  })
}

/** A blog post. The only page type on this site that is an article. */
export function articleHead(opts: {
  path: string
  title: string
  description: string
  image?: string
  publishedAt?: string
  author?: string
  tags?: ReadonlyArray<string>
}): Head {
  const head = shareHead({
    path: opts.path,
    title: titleWithSuffix(opts.title),
    description: opts.description,
    type: 'article',
    image: opts.image,
    imageAlt: opts.title,
  })
  if (opts.publishedAt) {
    head.meta.push({ property: 'article:published_time', content: opts.publishedAt })
  }
  if (opts.author) {
    head.meta.push({ name: 'author', content: opts.author })
  }
  if (opts.tags?.length) {
    head.meta.push({ property: 'article:section', content: opts.tags[0] })
  }
  return head
}

/** A job advert. */
export function jobHead(opts: {
  path: string
  title: string
  description: string
}): Head {
  return shareHead({
    path: opts.path,
    title: titleWithSuffix(opts.title),
    description: opts.description,
  })
}

/**
 * Kept out of the index.
 *
 * For a page that is public only because it has to be reachable without a
 * session. Checkout is the one here: it is a step in a purchase, not an answer
 * to anything anybody searches for, and a half-finished checkout in a search
 * result is a support ticket. `nofollow` alongside it, because the only link
 * out of that page is into Edushade's own registration flow.
 *
 * Its canonical still points at itself. A noindexed page with no canonical is
 * one a crawler may try to resolve against a query-string variant, and this
 * page has two search parameters.
 */
export function noindexHead(opts: { path: string; title: string; description: string }): Head {
  return {
    meta: [
      { title: opts.title },
      { name: 'description', content: opts.description },
      { name: 'robots', content: 'noindex, nofollow' },
    ],
    links: [{ rel: 'canonical', href: absoluteUrl(opts.path) }],
  }
}
