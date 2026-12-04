import { createFileRoute } from '@tanstack/react-router'
import { LegalDocument } from '../components/legal-document'
import { refundAndCancellationContent } from '../data/legal-content'

export const Route = createFileRoute('/refund-and-cancellation')({
  head: () => ({
    meta: [
      { title: 'Refund, Cancellation and Subscription Policy — Swati Publications' },
      {
        name: 'description',
        content: 'Refund, cancellation and subscription policy for Swati Publications.',
      },
    ],
  }),
  component: () => (
    <LegalDocument
      title="Refund, Cancellation and Subscription Policy"
      paragraphs={refundAndCancellationContent}
    />
  ),
})
