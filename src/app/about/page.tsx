import type { Metadata } from 'next'
import { ComingSoon } from '@/components/ui/ComingSoon'

export const metadata: Metadata = {
  title: 'About RMC',
  description:
    'Roku Management Consulting, LLC is a certified 8(a) Service-Disabled Veteran-Owned Small Business serving government, public, and private sector clients.',
  alternates: { canonical: '/about' },
}

export default function AboutPage() {
  return (
    <ComingSoon
      eyebrow="About RMC"
      title="A legacy of service, built on excellence."
      description="Roku Management Consulting, LLC is a certified 8(a) Service-Disabled Veteran-Owned Small Business serving government, public, and private sector clients. Our full story is being prepared."
      note="Our team brings specialized experience to every engagement. Contact us to learn how we can support your mission."
    />
  )
}
