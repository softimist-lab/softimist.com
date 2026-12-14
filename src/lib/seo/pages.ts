/**
 * Every fixed page a search engine is allowed to see, and what it says to one.
 *
 * ONE registry, because three things have to agree about the same page and
 * until they are written down together they will not: the title and
 * description in the head, the canonical URL, and the sitemap. A page added to
 * two of the three is a page that is either unindexed or advertised at an
 * address that returns a 404.
 *
 * Adding a page is a route file plus an entry here. The sitemap picks it up
 * with no further edit. The blog and the careers board are not in this list:
 * their pages come from content files, so they are generated from the same
 * index the pages themselves render from.
 *
 * ── On the copy ───────────────────────────────────────────────────────────
 *
 * Titles run to 65 characters, which is roughly where a desktop result
 * truncates, and the words that identify the page go first because a truncated
 * title loses its tail. Descriptions run to 170. No two of either are the same
 * string, which is the whole reason a near-duplicate description is worth
 * catching here rather than in Search Console four months later.
 */

export type PageSeo = {
  /** The path as served, starting with a slash. */
  path: string
  /** Up to 65 characters. */
  title: string
  /** Up to 170 characters. */
  description: string
  /** Honest values. A crawler told "daily" about a yearly page learns to
   * disbelieve the whole file. */
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly'
  /** Relative to the other pages on this site, which is all priority means. */
  priority: number
}

export const PAGES = {
  home: {
    path: '/',
    title: 'Softimist Limited | EdTech, IELTS and OTT Platforms',
    description:
      'Softimist Limited builds and runs four platforms: Edushade for learning, MockTest.live for IELTS, Playmist for streaming, and the Playmist Aggregator for catalogues.',
    changefreq: 'weekly',
    priority: 1.0,
  },
  products: {
    path: '/products',
    title: 'Products: Edushade, MockTest.live, Playmist, Aggregator',
    description:
      'The four Softimist platforms in detail. What each one does, who it is built for, and the features that are there on day one rather than on a roadmap.',
    changefreq: 'monthly',
    priority: 0.9,
  },
  services: {
    path: '/services',
    title: 'Software Services for Learning, Exams and Streaming',
    description:
      'Custom learning platforms, computer-delivered exam software, OTT infrastructure and content pipelines. What Softimist engineers for clients, and how a project runs.',
    changefreq: 'monthly',
    priority: 0.8,
  },
  pricing: {
    path: '/pricing',
    title: 'Pricing: Edushade Plans, Playmist and Custom Builds',
    description:
      'Edushade plans priced in BDT and in USD, a 14-day trial on every priced tier, and what the Playmist platforms and custom engineering are quoted on.',
    changefreq: 'monthly',
    priority: 0.8,
  },
  about: {
    path: '/about',
    title: 'About Softimist Limited and the Platforms It Runs',
    description:
      'Why Softimist builds platforms rather than one-off projects, how the team is split between engineering, product and domain work, and what each product is for.',
    changefreq: 'monthly',
    priority: 0.6,
  },
  contact: {
    path: '/contact',
    title: 'Contact Softimist: Sales, Support and Partnerships',
    description:
      'Reach the Softimist team about a platform, a custom build or a partnership. Phone, email, and a form whose subject names the product you are writing about.',
    changefreq: 'yearly',
    priority: 0.5,
  },
  blog: {
    path: '/blog',
    title: 'Softimist Blog: Notes From Building the Platforms',
    description:
      'Engineering write-ups from the Softimist team on learning platforms, computer-delivered IELTS, OTT streaming and the content pipelines underneath them.',
    changefreq: 'weekly',
    priority: 0.7,
  },
  careers: {
    path: '/careers',
    title: 'Careers at Softimist Limited: Open Engineering Roles',
    description:
      'Open roles at Softimist, what the team actually works on, and how hiring runs. Apply from the role page with a CV and a cover letter.',
    changefreq: 'weekly',
    priority: 0.6,
  },
  privacy: {
    path: '/privacy-policy',
    title: 'Privacy Policy | Softimist Limited',
    description:
      'What personal information Softimist Limited collects, why it is held, how long it is kept, who it is shared with, and the rights you have over it.',
    changefreq: 'yearly',
    priority: 0.3,
  },
  terms: {
    path: '/terms-of-service',
    title: 'Terms of Service | Softimist Limited',
    description:
      'The terms that govern use of Softimist Limited platforms and services: accounts, acceptable use, intellectual property, liability and termination.',
    changefreq: 'yearly',
    priority: 0.3,
  },
  refund: {
    path: '/refund-policy',
    title: 'Refund and Cancellation Policy | Softimist Limited',
    description:
      'When a Softimist Limited subscription or service fee can be refunded, how to cancel, what a trial covers, and how long a refund takes to reach you.',
    changefreq: 'yearly',
    priority: 0.3,
  },
  delivery: {
    path: '/delivery-policy',
    title: 'Service Delivery Policy | Softimist Limited',
    description:
      'How Softimist Limited delivers a platform after purchase: provisioning times, what onboarding includes, support hours, and what happens when something slips.',
    changefreq: 'yearly',
    priority: 0.3,
  },
} as const satisfies Record<string, PageSeo>

/** Every fixed page, in the order a sitemap should list them. */
export const PAGE_LIST: ReadonlyArray<PageSeo> = Object.values(PAGES)
