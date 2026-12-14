import { createFileRoute } from '@tanstack/react-router'
import { INDEXNOW_KEY } from '#/lib/seo/indexnow'

/**
 * /indexnow.txt: the IndexNow ownership proof.
 *
 * The body is the key and nothing else. No trailing newline is required and
 * none is added, because the verifier compares the file's contents to the key
 * it was handed.
 *
 * Cached for a day on purpose. The key changes only when it is deliberately
 * rotated, and a verifier that reads a stale copy still reads the right
 * answer, so there is nothing to gain from asking for it hourly.
 *
 * A route rather than a file in public/, for the same reason /sitemap.xml is
 * one: a static file and a route answering the same path is a race the static
 * file wins, and the route then sits there looking correct and never reached.
 *
 * Unlike /sitemap.xml this is NOT gated on IS_INDEXABLE. The gate exists so a
 * preview deployment cannot be indexed, and a preview deployment never submits
 * anything; refusing to serve the key would instead break verification on the
 * one host that does.
 */
export const Route = createFileRoute('/indexnow.txt')({
  server: {
    handlers: {
      GET: () =>
        new Response(INDEXNOW_KEY, {
          headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=86400',
          },
        }),
    },
  },
})
