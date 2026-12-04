import { createFileRoute } from '@tanstack/react-router'
import { LegalDocument } from '../components/legal-document'
import { aboutUsContent } from '../data/legal-content'

export const Route = createFileRoute('/about')({
  head: () => ({
    meta: [
      { title: 'About Us — Swati Publications' },
      { name: 'description', content: 'About SWATI and Swati Publications.' },
    ],
  }),
  component: () => (
    <LegalDocument
      title="SWATI – The Pride of Telugu Publishing"
      paragraphs={aboutUsContent}
    />
  ),
})
