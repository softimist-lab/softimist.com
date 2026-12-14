import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import {
  INDEXNOW_ENDPOINT,
  INDEXNOW_KEY,
  INDEXNOW_KEY_PATH,
  INDEXNOW_MAX_URLS,
} from '#/lib/seo/indexnow'

/**
 * The submission is made by a shell script, which cannot import these
 * constants and so restates two of them. That duplication is the one way this
 * breaks silently: the engine fetches the location the submission declared,
 * reads something that is not the key, and drops the URLs without anybody
 * seeing an error. So the script is read as text and held to the constants.
 */
const script = readFileSync(
  new URL('../../../scripts/indexnow-submit.sh', import.meta.url),
  'utf8',
)

describe('indexnow key', () => {
  it('is hexadecimal and inside the protocol range', () => {
    expect(INDEXNOW_KEY).toMatch(/^[a-f0-9]{8,128}$/)
  })

  it('is not the placeholder or an example value', () => {
    expect(INDEXNOW_KEY).not.toContain('__')
    // The key that mocktest.live serves. Copying it here would make every
    // submission for this host fail verification, since the engine would read
    // a different key back from softimist.com.
    expect(INDEXNOW_KEY).not.toBe('c2f2a4daa5afa1ea9c9aa1368ceed481')
  })

  it('is served from a path, not from the key name', () => {
    expect(INDEXNOW_KEY_PATH).toBe('/indexnow.txt')
    expect(INDEXNOW_KEY_PATH).not.toContain(INDEXNOW_KEY)
  })
})

describe('the script and the constants agree', () => {
  it('declares the same key location', () => {
    expect(script).toContain(`KEY_LOCATION="\${ORIGIN}${INDEXNOW_KEY_PATH}"`)
  })

  it('posts to the same endpoint', () => {
    expect(script).toContain(`ENDPOINT="${INDEXNOW_ENDPOINT}"`)
  })

  it('enforces the same ceiling', () => {
    expect(script).toContain(`MAX_URLS=${INDEXNOW_MAX_URLS}`)
  })

  it('defaults to this site, not the one it was ported from', () => {
    expect(script).toContain('INDEXNOW_ORIGIN:-https://softimist.com')
    expect(script).not.toContain('mocktest.live')
  })

  it('never holds a copy of the key', () => {
    expect(script).not.toContain(INDEXNOW_KEY)
  })
})
