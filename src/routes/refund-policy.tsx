import { createFileRoute } from '@tanstack/react-router'
import LegalPage from '#/components/LegalPage'
import { refundPolicy } from '#/data/legal'
import { PAGES } from '#/lib/seo/pages'
import { pageHead } from '#/lib/seo/meta'
import { breadcrumbSchema, ldJson } from '#/lib/seo/schema'

export const Route = createFileRoute('/refund-policy')({
  head: () => {
    const head = pageHead(PAGES.refund)
    return {
      meta: [
        ...head.meta,
        ...ldJson([
          breadcrumbSchema([
            { name: 'Softimist', path: '/' },
            { name: 'Refund & Cancellation', path: '/refund-policy' },
          ]),
        ]),
      ],
      links: head.links,
    }
  },
  component: RefundPage,
})

function RefundPage() {
  return <LegalPage doc={refundPolicy} />
}
