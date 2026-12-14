import { describe, expect, it } from 'vitest'

import { getAllPosts } from '#/lib/blog'
import { getActiveJobs, getJobBySlug } from '#/lib/careers'
import { PAGE_LIST } from '#/lib/seo/pages'
import { pageHead, titleWithSuffix } from '#/lib/seo/meta'
import { jobPostingSchema } from '#/lib/seo/schema'
import { buildSitemap } from '#/lib/seo/sitemap'
import { SITE_ORIGIN } from '#/lib/seo/site'

/**
 * These cover the three things that are easy to break silently: a title that
 * grows past what Google will print, a page that loses its canonical, and a
 * sitemap that quietly stops listing a post.
 */

function metaValue(
  head: ReturnType<typeof pageHead>,
  key: 'name' | 'property',
  value: string,
) {
  const found = head.meta.find((entry) => entry[key] === value)
  return found?.content
}

describe('titles and descriptions', () => {
  it('keeps every page title inside 65 characters', () => {
    for (const page of PAGE_LIST) {
      expect(titleWithSuffix(page.title).length, page.path).toBeLessThanOrEqual(65)
    }
  })

  it('keeps every page description inside 170 characters', () => {
    for (const page of PAGE_LIST) {
      expect(page.description.length, page.path).toBeLessThanOrEqual(170)
    }
  })

  it('gives every page its own title and description', () => {
    const titles = PAGE_LIST.map((page) => page.title)
    const descriptions = PAGE_LIST.map((page) => page.description)
    expect(new Set(titles).size).toBe(titles.length)
    expect(new Set(descriptions).size).toBe(descriptions.length)
  })
})

describe('page head', () => {
  it('emits an absolute canonical on the apex host', () => {
    for (const page of PAGE_LIST) {
      const head = pageHead(page)
      const canonical = head.links.find((link) => link.rel === 'canonical')
      expect(canonical?.href, page.path).toBe(
        page.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${page.path}`,
      )
    }
  })

  it('emits an Open Graph and Twitter card on every page', () => {
    for (const page of PAGE_LIST) {
      const head = pageHead(page)
      expect(metaValue(head, 'property', 'og:title'), page.path).toBeTruthy()
      expect(metaValue(head, 'property', 'og:image'), page.path).toContain(SITE_ORIGIN)
      expect(metaValue(head, 'name', 'twitter:card'), page.path).toBe('summary_large_image')
    }
  })
})

describe('sitemap', () => {
  const xml = buildSitemap()

  it('lists every fixed page', () => {
    for (const page of PAGE_LIST) {
      const loc = page.path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${page.path}`
      expect(xml, page.path).toContain(`<loc>${loc}</loc>`)
    }
  })

  it('lists every blog post with a lastmod', () => {
    for (const post of getAllPosts()) {
      expect(xml, post.slug).toContain(`<loc>${SITE_ORIGIN}/blog/${post.slug}</loc>`)
      expect(xml, post.slug).toContain(`<lastmod>${post.date}</lastmod>`)
    }
  })

  it('lists open roles and leaves closed ones out', () => {
    const open = getActiveJobs()
    expect(open.length).toBeGreaterThan(0)
    for (const job of open) {
      expect(xml, job.slug).toContain(`<loc>${SITE_ORIGIN}/careers/${job.slug}</loc>`)
    }
    const closed = getJobBySlug('devops-engineer')
    if (closed && closed.status !== 'active') {
      expect(xml).not.toContain(`<loc>${SITE_ORIGIN}/careers/${closed.slug}</loc>`)
    }
  })

  it('leaves the checkout out', () => {
    expect(xml).not.toContain('/checkout')
  })
})

/**
 * JobPosting is the one node on this site that Google polices rather than
 * merely reads. Markup left on a filled vacancy counts against the whole
 * domain, and a salary in the markup is a number a candidate will hold the
 * company to, so both are asserted rather than assumed.
 */
describe('job postings', () => {
  it('states the location the ad itself states, and no company address', () => {
    for (const job of getActiveJobs()) {
      const node = jobPostingSchema(job) as Record<string, never>
      const place = node.jobLocation as unknown as {
        address: { addressLocality: string; streetAddress?: string }
      }
      expect(place.address.addressLocality, job.slug).toBe(job.location)
      expect(place.address.streetAddress, job.slug).toBeUndefined()
      // The company's own registered address is a separate, unsettled
      // question. The hiring organisation is a bare reference for exactly
      // that reason, so nothing here can assert one by accident.
      expect(Object.keys(node.hiringOrganization), job.slug).toEqual(['@id'])
    }
  })

  it('reads a stated salary range and refuses to invent one', () => {
    const stated = jobPostingSchema({
      title: 'x', slug: 'x', description: 'x', location: 'x', type: 'Full Time',
      date: '2026-06-14', salary: '25,000 – 40,000 BDT/month',
    })
    expect(stated.baseSalary).toEqual({
      '@type': 'MonetaryAmount',
      currency: 'BDT',
      value: { '@type': 'QuantitativeValue', minValue: 25000, maxValue: 40000, unitText: 'MONTH' },
    })

    const capped = jobPostingSchema({
      title: 'x', slug: 'x', description: 'x', location: 'x', type: 'Full Time',
      date: '2026-06-14', salary: 'Up to 30,000 BDT/month',
    })
    expect((capped.baseSalary as { value: { maxValue: number } }).value.maxValue).toBe(30000)

    for (const salary of [undefined, 'Negotiable', 'Competitive', '40,000 BDT', '$2,000/month']) {
      const node = jobPostingSchema({
        title: 'x', slug: 'x', description: 'x', location: 'x', type: 'Full Time',
        date: '2026-06-14', salary,
      })
      expect(node.baseSalary, String(salary)).toBeUndefined()
    }
  })

  it('maps the employment type, or omits it rather than guessing', () => {
    const base = { title: 'x', slug: 'x', description: 'x', location: 'x', date: '2026-06-14' }
    expect(jobPostingSchema({ ...base, type: 'Full Time' }).employmentType).toBe('FULL_TIME')
    expect(jobPostingSchema({ ...base, type: 'Internship' }).employmentType).toBe('INTERN')
    expect(jobPostingSchema({ ...base, type: 'Seasonal-ish' }).employmentType).toBeUndefined()
  })
})
