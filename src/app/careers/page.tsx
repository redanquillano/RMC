import type { Metadata } from 'next'
import Link from 'next/link'
import { ComingSoon } from '@/components/ui/ComingSoon'

export const metadata: Metadata = {
  title: 'Careers',
  description:
    'Explore careers at Roku Management Consulting. Submit your resume through our contact form to be considered for future opportunities.',
  alternates: { canonical: '/careers' },
}

export default function CareersPage() {
  return (
    <ComingSoon
      eyebrow="Available positions"
      title="Explore careers at Roku Management Consulting."
      description="Open positions will be listed here. We carefully review every resume and match candidates with the opportunities that fit their skills."
      note="To submit your resume now, use our contact form and select “Submit resume.” Only candidates selected for an interview will be contacted."
    >
      <Link
        href="/contact"
        prefetch={false}
        className="font-medium text-foreground underline-offset-4 hover:underline"
      >
        Submit your resume
      </Link>
    </ComingSoon>
  )
}
