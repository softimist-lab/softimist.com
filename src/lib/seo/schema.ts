import { legalContact } from '#/data/legal'
import type { Product } from '#/types'
import { absoluteUrl, ORGANISATION_NAME, SITE_NAME, SOCIAL_PROFILES } from './site'

/**
 * schema.org, for the machines that read a page before a person does.
 *
 * Rendered through TanStack's own `script:ld+json` head entry, which JSON
 * encodes and HTML escapes the object, so an apostrophe in an FAQ answer, or
 * the literal string "</script>" inside one, cannot break out of the tag.
 * Hand-rolled JSON written into dangerouslySetInnerHTML is where that bug
 * lives.
 *
 * Every node here describes something that is actually on the page it is
 * attached to. That is not pedantry. Structured data describing content a
 * visitor cannot see is what Google calls spammy structured data, and the
 * penalty is the whole domain's rich results being switched off.
 *
 * ── ON LOCATION ───────────────────────────────────────────────────────────
 *
 * No node here carries an address, an addressLocality or an areaServed, and
 * that is deliberate rather than an omission. The footer and the legal pages
 * state a Dhaka address; whether that is still the company's address is an open
 * question as of December 2026, and a PostalAddress in JSON-LD is a far harder
 * claim to walk back than a line of body copy. A contact email and a telephone
 * number are published on /contact, so those are here; a place is not.
 */

export type JsonLd = Record<string, unknown>

/** A stable name for the publisher, so other nodes can point at it. */
const ORG_ID = '#organisation'

/** The same, for the site, so a page can say which site it is part of. */
const WEBSITE_ID = '#website'

/**
 * A pointer to the organisation node, for any node that needs one.
 *
 * A reference, never a second copy. The organisation is emitted once per page
 * with its `@id`, and everything else names that id. Inlining the object would
 * put the logo and the four social accounts into the markup several times over,
 * and the copies would disagree the first time one of them changed.
 */
export function organisationRef(): JsonLd {
  return { '@id': absoluteUrl('/') + ORG_ID }
}

/**
 * The company. Emitted on every page, which is what makes the reference above
 * resolvable from anywhere.
 */
export function organisationSchema(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': absoluteUrl('/') + ORG_ID,
    name: ORGANISATION_NAME,
    alternateName: SITE_NAME,
    url: absoluteUrl('/'),
    // Not /logo512.png: that file is React's atom, left over from the template
    // this project started from, and it is not a Softimist asset.
    logo: absoluteUrl('/logo-mark-512.png'),
    sameAs: [...SOCIAL_PROFILES],
    // The registration numbers the footer already prints. A company number is
    // the one identifier about a company that a search engine can verify
    // against a register, and both of these are on the page.
    identifier: [
      {
        '@type': 'PropertyValue',
        name: 'Certificate of Incorporation No.',
        value: legalContact.incorporationNumber,
      },
      {
        '@type': 'PropertyValue',
        name: 'Trade License No.',
        value: legalContact.tradeLicenseNumber,
      },
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: legalContact.supportEmail,
      telephone: legalContact.phone,
      availableLanguage: ['en'],
    },
  }
}

/** The site itself. Emitted on the home page, which is the page that is it. */
export function websiteSchema(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': absoluteUrl('/') + WEBSITE_ID,
    name: SITE_NAME,
    url: absoluteUrl('/'),
    inLanguage: 'en',
    publisher: organisationRef(),
  }
}

/**
 * The published price range for the products that have one.
 *
 * Only two do. Edushade's international catalogue runs from $69 to $249 a month
 * (src/data/pricing.ts) and MockTest.live sells a free tier plus one-off plans
 * at $14, $29 and $49. Playmist and the Aggregator are quoted per deployment,
 * so they get no `offers` at all rather than a made-up one: a price in markup
 * that is not a price on the page is the exact thing that gets rich results
 * switched off.
 */
const PRICE_RANGE: Record<string, { low: number; high: number; currency: string }> = {
  edushade: { low: 69, high: 249, currency: 'USD' },
  mocktest: { low: 0, high: 49, currency: 'USD' },
}

/**
 * A product, as the piece of software it is.
 *
 * `SoftwareApplication` rather than `Product`, because all four of these are
 * web applications and that is the type whose properties fit: an application
 * category and an operating system say more about a hosted platform than a
 * brand and a SKU do.
 */
export function productSchema(product: Product, opts: { image: string; category: string }): JsonLd {
  const price = PRICE_RANGE[product.id]
  return {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    '@id': `${absoluteUrl('/products')}#${product.id}`,
    name: product.name,
    description: product.description,
    applicationCategory: opts.category,
    operatingSystem: 'Web',
    url: product.href.startsWith('http') ? product.href : absoluteUrl(`/products#${product.id}`),
    image: absoluteUrl(opts.image),
    publisher: organisationRef(),
    ...(price
      ? {
          offers: {
            '@type': 'AggregateOffer',
            priceCurrency: price.currency,
            lowPrice: price.low,
            highPrice: price.high,
          },
        }
      : {}),
  }
}

/**
 * A trail, for a page that genuinely sits under another one.
 *
 * Emitted on the two page types that have a parent a reader can click to: a
 * blog post under /blog, and a job advert under /careers. The fixed pages are
 * all one level deep, and a breadcrumb reading "Home > Pricing" tells a crawler
 * nothing it does not get from the URL.
 */
export function breadcrumbSchema(trail: ReadonlyArray<{ name: string; path: string }>): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((step, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: step.name,
      item: absoluteUrl(step.path),
    })),
  }
}

/** A blog post. */
export function blogPostingSchema(opts: {
  path: string
  title: string
  description: string
  image: string
  datePublished: string
  author: string
  authorRole: string
  tags: ReadonlyArray<string>
}): JsonLd {
  const canonical = absoluteUrl(opts.path)
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: opts.title,
    description: opts.description,
    inLanguage: 'en',
    image: [absoluteUrl(opts.image)],
    url: canonical,
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
    datePublished: opts.datePublished,
    // No dateModified. Nothing in this repo records when a post was last
    // edited, and a dateModified that is really the deploy date teaches a
    // crawler that the field means nothing on this site.
    ...(opts.tags.length > 0 ? { keywords: opts.tags.join(', ') } : {}),
    author: {
      '@type': 'Person',
      name: opts.author,
      ...(opts.authorRole ? { jobTitle: opts.authorRole } : {}),
    },
    publisher: organisationRef(),
  }
}

/**
 * The products a page lists, in the order it lists them.
 *
 * For /products, where the page really is a list of four things. Each entry
 * points at the SoftwareApplication node the same page emits, so the list and
 * the items are one graph rather than two unrelated piles of markup.
 */
export function productListSchema(products: ReadonlyArray<Product>): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Softimist products',
    itemListElement: products.map((product, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: product.name,
      item: `${absoluteUrl('/products')}#${product.id}`,
    })),
  }
}

/** Questions already on the page, marked up as the questions they are. */
export function faqSchema(items: ReadonlyArray<{ question: string; answer: string }>): JsonLd | null {
  if (items.length === 0) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  }
}

/**
 * A salary, but only when the ad states one unambiguously.
 *
 * The two shapes on the site are "25,000 – 40,000 BDT/month" and "Up to 30,000
 * BDT/month". Anything else returns null rather than being guessed at, because
 * a salary is the one field in a job ad a candidate will hold you to, and
 * markup that disagrees with the page is worse than markup that is absent.
 */
function salarySchema(salary: string | undefined): JsonLd | null {
  if (!salary) return null
  if (!/BDT/i.test(salary)) return null
  const unitText = /month/i.test(salary) ? 'MONTH' : /year/i.test(salary) ? 'YEAR' : null
  if (!unitText) return null

  const amounts = (salary.replace(/,/g, '').match(/\d+/g) ?? []).map(Number)
  const value =
    amounts.length === 2
      ? { '@type': 'QuantitativeValue', minValue: amounts[0], maxValue: amounts[1], unitText }
      : amounts.length === 1 && /up to/i.test(salary)
        ? { '@type': 'QuantitativeValue', maxValue: amounts[0], unitText }
        : null
  if (!value) return null

  return { '@type': 'MonetaryAmount', currency: 'BDT', value }
}

const EMPLOYMENT_TYPE: Record<string, string> = {
  'full time': 'FULL_TIME',
  'full-time': 'FULL_TIME',
  'part time': 'PART_TIME',
  'part-time': 'PART_TIME',
  contract: 'CONTRACTOR',
  internship: 'INTERN',
}

/**
 * An open role.
 *
 * `jobLocation` is where the WORK happens, which is not the same question as
 * where the company is registered, and only the first of those is settled. The
 * value comes from the ad's own location line, so the markup can never say
 * something the page does not, and `hiringOrganization` is a bare reference
 * carrying no address of its own.
 *
 * Only ever emitted for a role whose status is active. Google treats markup
 * left on a filled role as a posting that should have been taken down, and
 * penalises the site for it, so a closed ad keeps its breadcrumb and nothing
 * more.
 */
export function jobPostingSchema(job: {
  title: string
  slug: string
  description: string
  location: string
  type: string
  date: string
  salary?: string
}): JsonLd {
  const canonical = absoluteUrl(`/careers/${job.slug}`)
  const baseSalary = salarySchema(job.salary)
  const employmentType = EMPLOYMENT_TYPE[job.type.trim().toLowerCase()]

  return {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description,
    identifier: { '@type': 'PropertyValue', name: ORGANISATION_NAME, value: job.slug },
    datePosted: job.date,
    hiringOrganization: organisationRef(),
    // The ad's own words. "Onsite — Niketon, Gulshan, Dhaka" and "Dhaka,
    // Bangladesh" are both addressLocality-shaped rather than a street
    // address, so they go in as written instead of being split into fields
    // the ad never filled in.
    jobLocation: {
      '@type': 'Place',
      address: { '@type': 'PostalAddress', addressLocality: job.location },
    },
    url: canonical,
    mainEntityOfPage: { '@type': 'WebPage', '@id': canonical },
    // The page carries its own application form.
    directApply: true,
    ...(employmentType ? { employmentType } : {}),
    ...(baseSalary ? { baseSalary } : {}),
  }
}

/** Wraps nodes for the `meta` array, which is where router-core renders them. */
export function ldJson(nodes: ReadonlyArray<JsonLd | null>) {
  return nodes
    .filter((node): node is JsonLd => node !== null)
    .map((node) => ({ 'script:ld+json': node }))
}
