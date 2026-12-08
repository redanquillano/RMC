import Image from 'next/image'
import Link from 'next/link'
import { NAV_ITEMS, SITE } from '@/lib/site'
import { Separator } from '@/components/ui/separator'

const servicesItem = NAV_ITEMS.find((item) => item.href === '/services')

const exploreLinks = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Careers', href: '/careers' },
  { label: 'Contact', href: '/contact' },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/30">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr] lg:gap-12">
        <div className="max-w-sm">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            aria-label={`${SITE.name} home`}
          >
            <Image src="/logo.png" alt="RMC logo" width={34} height={37} className="h-9 w-auto" />
            <span className="text-sm font-semibold tracking-tight">{SITE.name}</span>
          </Link>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">{SITE.description}</p>
          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm">
            {SITE.socialLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-sm font-medium text-foreground underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {link.label}
              </a>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {exploreLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold">Services</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {servicesItem?.children?.map((service) => (
              <li key={service.href}>
                <Link
                  href={service.href}
                  className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  {service.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold">Contact</h2>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <a
                href={SITE.phoneHref}
                className="rounded-sm font-medium text-foreground transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {SITE.phone}
              </a>
            </li>
            <li>
              <a
                href={SITE.emailHref}
                className="rounded-sm font-medium text-foreground transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {SITE.email}
              </a>
            </li>
            <li>
              <Link
                href="/contact"
                prefetch={false}
                className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                Send us a message
              </Link>
            </li>
            <li>
              <a
                href={SITE.privacyUrl}
                className="rounded-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                rel="noopener noreferrer"
              >
                Privacy statement
              </a>
            </li>
          </ul>
        </div>
      </div>

      <Separator />

      <div className="container-page flex flex-col gap-2 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p>
          © {SITE.copyrightYear} {SITE.legalName}.
        </p>
      </div>
    </footer>
  )
}
