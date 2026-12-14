import { createFileRoute } from '@tanstack/react-router'
import { IS_INDEXABLE } from '#/lib/seo/site'
import { buildSitemap } from '#/lib/seo/sitemap'

/**
 * /sitemap.xml
 *
 * A server route, meaning an HTTP handler rather than a page. The square
 * brackets are TanStack's escape for a literal dot in a filename: without them
 * `sitemap.xml.tsx` would be read as the route `/sitemap/xml`.
 *
 * Generated per request rather than written out by hand. It costs almost
 * nothing, since the registry and both content indexes are constants, and it
 * means the file cannot go stale the way a checked-in XML file does the first
 * time somebody adds a post and forgets.
 */
export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () => {
        if (!IS_INDEXABLE) {
          return new Response('Not found', { status: 404 })
        }
        return new Response(buildSitemap(), {
          headers: {
            'Content-Type': 'application/xml; charset=utf-8',
            // An hour. Long enough that a crawler re-fetching it costs nothing,
            // short enough that a new post shows up the same day.
            'Cache-Control': 'public, max-age=3600',
          },
        })
      },
    },
  },
})
