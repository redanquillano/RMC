export const HOME_HERO = {
  title: 'Innovative Solutions for Government Contractors',
  body: "We blend innovation, expertise, and dedication to empower your organization's potential.",
  primaryCta: { label: 'Contact us', href: '/contact' },
  secondaryCta: { label: 'Our services', href: '#services' },
} as const

export const CERTIFICATIONS = {
  caption:
    'Certified service-disabled veteran-owned and 8(a) small business, ready to support government and public-sector missions.',
  /** Exactly four individual official/local certification assets; no combined five-seal image. */
  logos: [
    { src: '/8(a) Certified.jpg', alt: '8(a) Certified' },
    { src: '/SWAM_LOGO.jpg', alt: 'SWAM logo' },
    { src: '/VOSB logo.png', alt: 'VOSB logo' },
    {
      src: '/Virginia-Values-Veterans-Certified-Company.png',
      alt: 'Virginia Values Veterans Certified Company',
    },
  ],
} as const

export const SERVICES_INTRO = {
  eyebrow: 'Our services',
  heading:
    'We are dedicated to helping public and private sector organizations achieve their full potential.',
  body: 'Our expert team works closely with organizations to optimize people, processes, and performance—ensuring that you are well-positioned for growth and success.',
} as const

export const WHY_RMC = {
  eyebrow: 'Why RMC',
  heading: 'Why choose RMC?',
  cards: [
    {
      title: 'Commitment to Excellence',
      body: 'RMC delivers top-tier service by focusing on quality at every level, ensuring your business receives optimal support and solutions.',
    },
    {
      title: 'Industry Expertise',
      body: 'With extensive knowledge in government contracting, RMC provides customized strategies that meet your specific needs, helping your company excel.',
    },
    {
      title: 'Innovative Solutions',
      body: 'RMC uses advanced technology and efficient processes to streamline operations and keep your business competitive in a rapidly changing market.',
    },
  ],
} as const

export const HOME_CTA = {
  eyebrow: 'Get started today',
  heading: 'Schedule Your FREE Consultation',
  body: 'Discover how we can help your business grow and thrive in the government contracting space.',
  cta: { label: 'Contact us', href: '/contact' },
} as const

export const CONTACT_COPY = {
  eyebrow: 'Contact us',
  heading: 'Ready to build your business and win your next federal contract?',
  intro: 'Submit our contact form to request your FREE consultation.',
} as const
