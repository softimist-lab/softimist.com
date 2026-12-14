import { createFileRoute } from '@tanstack/react-router'
import LegalPage from '#/components/LegalPage'
import { termsOfService } from '#/data/legal'
import { PAGES } from '#/lib/seo/pages'
import { pageHead } from '#/lib/seo/meta'
import { breadcrumbSchema, ldJson } from '#/lib/seo/schema'

export const Route = createFileRoute('/terms-of-service')({
  head: () => {
    const head = pageHead(PAGES.terms)
    return {
      meta: [
        ...head.meta,
        ...ldJson([
          breadcrumbSchema([
            { name: 'Softimist', path: '/' },
            { name: 'Terms of Service', path: '/terms-of-service' },
          ]),
        ]),
      ],
      links: head.links,
    }
  },
  component: TermsPage,
})

function TermsPage() {
  return <LegalPage doc={termsOfService} />
}
