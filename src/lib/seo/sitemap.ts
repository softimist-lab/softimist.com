import { getAllPosts } from '#/lib/blog'
import { getActiveJobs } from '#/lib/careers'
import { PAGE_LIST } from './pages'
import { absoluteUrl } from './site'

/**
 * /sitemap.xml, built from the same sources the pages are.
 *
 * A string rather than a route so it can be tested. A sitemap is the one file
 * on a site that nobody looks at and every crawler does, and the ways it goes
 * wrong are all silent: a relative URL, a page listed after it was taken down,
 * a `&` in a query string left unescaped.
 *
 * The three things it covers are the three things that exist: the fixed pages
 * from the registry, every blog post from the MDX index, and every ACTIVE job
 * from the careers index. Closed roles are left out on purpose. Their pages
 * still resolve for anyone holding the link, but advertising a filled vacancy
 * to a crawler is a promise the careers page itself no longer makes.
 *
 * /checkout is absent for the same reason it carries `noindex`: it is a step in
 * a purchase, not a destination.
 */

/** XML text escaping. A bare `&` is enough to invalidate the whole file. */
function xml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

/** YYYY-MM-DD, which is a valid W3C datetime and all these dates record. */
function lastmodOf(date: string): string | undefined {
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return undefined
  return parsed.toISOString().slice(0, 10)
}

function urlEntry(opts: {
  loc: string
  changefreq: string
  priority: number
  lastmod?: string
}): string {
  return [
    '  <url>',
    `    <loc>${xml(opts.loc)}</loc>`,
    ...(opts.lastmod ? [`    <lastmod>${xml(opts.lastmod)}</lastmod>`] : []),
    `    <changefreq>${opts.changefreq}</changefreq>`,
    `    <priority>${opts.priority.toFixed(1)}</priority>`,
    '  </url>',
  ].join('\n')
}

export function buildSitemap(): string {
  const entries: Array<string> = []

  // The fixed pages carry no lastmod. Nothing in the repo records when a page's
  // copy last changed, and a date that is really "the day this was deployed"
  // teaches a crawler the field means nothing here, which costs more than
  // leaving it out.
  for (const page of PAGE_LIST) {
    entries.push(
      urlEntry({
        loc: absoluteUrl(page.path),
        changefreq: page.changefreq,
        priority: page.priority,
      }),
    )
  }

  // A post and a job advert both carry a date, which is the one date on record
  // for either. There is no edit log, so the published date is what lastmod
  // honestly says.
  for (const post of getAllPosts()) {
    entries.push(
      urlEntry({
        loc: absoluteUrl(`/blog/${post.slug}`),
        changefreq: 'yearly',
        priority: 0.6,
        lastmod: lastmodOf(post.date),
      }),
    )
  }

  for (const job of getActiveJobs()) {
    entries.push(
      urlEntry({
        loc: absoluteUrl(`/careers/${job.slug}`),
        changefreq: 'weekly',
        priority: 0.5,
        lastmod: lastmodOf(job.date),
      }),
    )
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n')
}
