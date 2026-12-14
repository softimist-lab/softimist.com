import { createFileRoute } from '@tanstack/react-router'
import LegalPage from '#/components/LegalPage'
import { deliveryPolicy } from '#/data/legal'
import { PAGES } from '#/lib/seo/pages'
import { pageHead } from '#/lib/seo/meta'
import { breadcrumbSchema, ldJson } from '#/lib/seo/schema'

export const Route = createFileRoute('/delivery-policy')({
  head: () => {
    const head = pageHead(PAGES.delivery)
    return {
      meta: [
        ...head.meta,
        ...ldJson([
          breadcrumbSchema([
            { name: 'Softimist', path: '/' },
            { name: 'Service Delivery', path: '/delivery-policy' },
          ]),
        ]),
      ],
      links: head.links,
    }
  },
  component: DeliveryPage,
})

function DeliveryPage() {
  return <LegalPage doc={deliveryPolicy} />
}
