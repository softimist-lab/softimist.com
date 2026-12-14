/**
 * IndexNow: telling the search engines that are not Google.
 *
 * Google already has what it needs. The domain property is verified, the
 * sitemap was submitted on 14 December 2026 and read back as Success with all
 * 18 pages discovered. Bing has the same sitemap and took the 18 URLs through
 * URL Submission as well.
 *
 * What neither of those covers is the next change. A sitemap is polled when
 * the engine feels like it; IndexNow is a push, and one call to
 * api.indexnow.org fans out to Bing, Yandex, Seznam and Naver together. For a
 * site whose blog gains a post every few weeks, that is the difference between
 * a new post being found the same day and being found whenever a crawler next
 * wanders past.
 *
 * WHY THE KEY SITS IN THE SOURCE
 *
 * It is not a secret and nothing is gained by hiding it. Its whole job is to
 * be fetched from this host by the engine: serving it is what proves that
 * whoever submits URLs for this domain controls the domain. Putting it in an
 * env file would make it a secret that is published on request, which is a
 * worse shape than a constant that is honest about being public.
 *
 * WHY /indexnow.txt AND NOT /<key>.txt
 *
 * The protocol's default is to serve the key at `https://host/<key>.txt`,
 * which here would mean a route file named after the key and a rename on every
 * rotation. The spec allows any location so long as the submission declares it
 * in `keyLocation`, so the file keeps a name a person can read and the key
 * stays a constant in one place.
 */

/** 32 hex characters, inside the protocol's 8 to 128 range. */
export const INDEXNOW_KEY = '32c0d401bc6445c1b12a57bb72269cb4'

/** Where the key is served, and what every submission must declare. */
export const INDEXNOW_KEY_PATH = '/indexnow.txt'

/**
 * The endpoint.
 *
 * api.indexnow.org fans a submission out to every participating engine, so one
 * call reaches all of them. Posting to a single engine's own host would reach
 * only that engine.
 *
 * The submission itself is made by `scripts/indexnow-submit.sh`, which reads
 * the key off /indexnow.txt rather than keeping a second copy. These constants
 * are the contract that script is written against.
 */
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow'

/** The protocol's ceiling on one submission. */
export const INDEXNOW_MAX_URLS = 10_000
