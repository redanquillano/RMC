import { SERVICES } from './services'

const fallbackUrl = 'https://rokumanagement.com'

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? fallbackUrl).replace(/\/+$/, '')

export const SITE = {
  name: 'Roku Management Consulting',
  shortName: 'RMC',
  legalName: 'Roku Management Consulting, LLC',
  tagline: 'Innovative Solutions for Government Contractors',
  description:
    'Roku Management Consulting delivers acquisition support, medical professional services, human resource generalist support, IT, program management, curriculum development and training, and custodial services for government and commercial organizations.',
  url: SITE_URL,
  phone: '+1 (804) 326-4040',
  phoneHref: 'tel:+18043264040',
  email: 'RMC-Sales@rokumanagement.com',
  emailHref: 'mailto:RMC-Sales@rokumanagement.com',
  copyrightYear: '2026',
  privacyUrl: '/privacy',
  socialLinks: [
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/company/roku-management-consulting/about/',
    },
    {
      label: 'Facebook',
      href: 'https://www.facebook.com/profile.php?id=100066421165419',
    },
  ],
} as const

export type NavItem = {
  label: string
  href: string
  children?: { label: string; href: string }[]
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'About', href: '/about' },
  {
    label: 'Services',
    href: '/services',
    children: SERVICES.map((service) => ({
      label: service.navLabel,
      href: `/services/${service.slug}`,
    })),
  },
  { label: 'Solutions', href: '/solutions' },
  { label: 'Careers', href: '/careers' },
  { label: 'Partnerships', href: '/partnerships' },
  { label: 'Contact', href: '/contact' },
]
