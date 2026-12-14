import { createFileRoute } from '@tanstack/react-router'
import LegalPage from '#/components/LegalPage'
import { privacyPolicy } from '#/data/legal'
import { PAGES } from '#/lib/seo/pages'
import { pageHead } from '#/lib/seo/meta'
import { breadcrumbSchema, ldJson } from '#/lib/seo/schema'

export const Route = createFileRoute('/privacy-policy')({
  head: () => {
    const head = pageHead(PAGES.privacy)
    return {
      meta: [
        ...head.meta,
        ...ldJson([
          breadcrumbSchema([
            { name: 'Softimist', path: '/' },
            { name: 'Privacy Policy', path: '/privacy-policy' },
          ]),
        ]),
      ],
      links: head.links,
    }
  },
  component: PrivacyPage,
})

function PrivacyPage() {
  return <LegalPage doc={privacyPolicy} />
}
