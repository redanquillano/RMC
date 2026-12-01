import Image from 'next/image'
import { CERTIFICATIONS } from '@/features/marketing/content'

export function CertificationsStrip() {
  return (
    <section aria-label="Certifications" className="border-b border-border bg-muted/30">
      <div className="container-page py-8 sm:py-10">
        <div className="flex flex-col items-center gap-5 rounded-xl border border-border bg-white px-5 py-5 sm:flex-row sm:justify-between sm:px-6">
          <Image
            src="/seals.png"
            alt={CERTIFICATIONS.alt}
            width={362}
            height={69}
            className="h-auto w-full max-w-[26rem]"
          />
          <p className="max-w-sm text-center text-sm leading-6 text-neutral-700 sm:text-left">
            {CERTIFICATIONS.caption}
          </p>
        </div>
      </div>
    </section>
  )
}
