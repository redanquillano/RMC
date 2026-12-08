/**
 * About page copy.
 *
 * Approved facts and wording come from `public/About Us.docx` (updated
 * 2026-12-05). Light edits improve punctuation and readability without adding
 * company history, credentials, locations, or service claims.
 */
export const ABOUT = {
  eyebrow: 'About us',
  title: 'Bringing People Together to Create Real Change',
  intro:
    'Roku Management Consulting, LLC is a certified 8(a) Service-Disabled Veteran-Owned Small Business serving government and commercial clients. We provide strategic advice and practical solutions that get people working together and deliver tangible results.',
  facts: [
    { label: 'Founded', value: '2019' },
    { label: 'Certification', value: '8(a) and SDVOSB' },
    { label: 'Headquarters', value: 'Henrico, Virginia' },
  ],
  coverage: {
    heading: 'Where We Provide Our Services',
    body: 'We support clients in eight countries, nine U.S. states, and two U.S. jurisdictions. Our headquarters is in Henrico, Virginia. Use the map or the location directory to explore our coverage and office.',
  },
  legacy: {
    heading: 'A Legacy of Excellence',
    body: 'Founded in 2019 on integrity and excellence, Roku Management Consulting, LLC is a certified 8(a) Service-Disabled Veteran-Owned Small Business serving both government and commercial clients. Our team brings decades of combined service and leadership experience to every project we undertake. We operate by the standards we learned in uniform: do the job right, keep our word, and put the mission first.',
    image: {
      src: '/images/why-rmc-office-background.jpg',
      alt: 'A diverse team meets around a conference table in a sunlit office with city views.',
    },
  },
  missionVision: {
    heading: 'Our mission and vision',
    missionHeading: 'Our mission',
    missionBody:
      "We're a trusted advisor, providing strategic advice and practical solutions that get people working together and deliver tangible results for our clients. We are guided by our responsibility to our system of government, the public, and the media, which safeguards our freedom to practice our profession.",
    visionHeading: 'Our vision',
    visionBody:
      'We see government and the private sector working in genuine partnership, with the right people, processes, and technology in place to deliver sustainable, positive change for the people and communities they serve.',
    image: {
      src: '/images/service-program-management.jpg',
      alt: 'A consultant presents a strategy on a whiteboard to a team.',
    },
  },
  values: {
    heading: 'Our values',
    items: [
      {
        name: 'Integrity',
        body: 'We make every decision with integrity and hold ourselves to the highest standards of quality and ethics.',
      },
      {
        name: 'Collaboration and trust',
        body: 'We build real relationships and take the time to understand your world, so every recommendation aligns with your vision and objectives.',
      },
      {
        name: 'Excellence',
        body: 'Highly skilled people bring their knowledge, experience, and commitment to every project.',
      },
      {
        name: 'Service',
        body: 'As a veteran-owned business, we bring a genuine service mindset and a real sense of precision and discipline to everything we do.',
      },
    ],
    image: {
      src: '/images/careers-team-collaboration.jpg',
      alt: 'A team collaborates around a table with laptops, tablets, and documents.',
    },
  },
  whoWeServe: {
    heading: 'Who we serve',
    body: "We work with federal, state, and local government agencies as well as commercial organizations. It's the same commitment to compliance, quality, and tangible results across the board.",
    links:
      'For more on how we can support your organization, explore our services, review our solutions, or see the organizations we work with.',
    image: {
      src: '/images/about-who-we-serve-meeting.jpg',
      alt: 'Professionals in a conference room meeting with a presenter at a flip chart.',
    },
  },
  technology: {
    heading: 'Technology Meets Strategy',
    body: 'Technology drives change, and we help clients stay ahead of it. Our information technology services streamline processes, strengthen efficiency, and secure operations. We use technology not only to solve problems but to unlock opportunities for growth and innovation.',
    linkLabel: 'Explore our information technology services',
    linkHref: '/services/information-technology',
    image: {
      src: '/images/service-information-technology.jpg',
      alt: 'IT professional working at a dual-monitor workstation.',
    },
  },
  certifications: {
    sectionLabel: 'Certifications and identifiers',
    eyebrow: 'Credentials',
    heading: 'Certifications and identifiers',
    caption:
      'Roku Management Consulting, LLC is an 8(a) and Service-Disabled Veteran-Owned Small Business and is certified as such. We are ready to support government buyers under both small business set-aside and sole-source authorities.',
    identifiers: [
      { label: 'CAGE Code', value: '8BDU1' },
      { label: 'Unique Entity ID (UEI)', value: 'P2PMNC4XGGL9' },
    ],
  },
  partner: {
    eyebrow: 'Partner With Us',
    heading: 'Your mission is our mission.',
    body: "If you're dealing with a complex set of regulations, implementing a piece of technology, or driving change through your organization, we are absolutely committed to your success. Get in touch and we'll get you started.",
    cta: { label: 'Contact us', href: '/contact' },
  },
} as const
