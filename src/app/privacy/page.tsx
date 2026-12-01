import type { Metadata } from 'next'
import { ComingSoon } from '@/components/ui/ComingSoon'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy Statement',
  description:
    'How Roku Management Consulting handles the information you submit through this website.',
  alternates: { canonical: '/privacy' },
}

export default function PrivacyPage() {
  return (
    <ComingSoon
      eyebrow="Privacy"
      title="Privacy statement."
      description="Our full privacy statement is being finalized. We collect only the information you choose to submit through our contact form and use it to respond to your inquiry."
      note={`For privacy questions, call ${SITE.phone}. We do not sell your personal information.`}
    />
  )
}
