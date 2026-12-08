export type PartnershipOrganization = {
  id: string
  name: string
  url: string
  logoSrc: string
  logoAlt: string
  /** Authentic mark source; proportions are preserved and the mark is not recolored. */
  logoSource: string
  /** No organization in this directory is asserted to be a formally confirmed ROKU partner. */
  relationshipStatus: 'client-confirmation-required'
  /** Concise factual organization summary; no ROKU relationship claims. */
  description: string
}

export const PARTNERSHIP_ORGANIZATIONS: PartnershipOrganization[] = [
  {
    id: 'dodea',
    name: 'DoDEA',
    description:
      'Provides prekindergarten through Grade 12 education to eligible military-connected students and families worldwide, supporting educational continuity across military assignments.',
    url: 'https://www.dodea.edu/about/about-dodea/dowea-schools-worldwide',
    logoSrc: '/images/partnerships/dodea.png',
    logoAlt: 'DoDEA logo',
    logoSource: 'https://commons.wikimedia.org/wiki/Special:FilePath/DoDEA_Logo.png',
    relationshipStatus: 'client-confirmation-required',
  },
  {
    id: 'us-department-of-commerce',
    name: 'U.S. Department of Commerce',
    description:
      'Supports economic growth and opportunity by promoting conditions that help businesses, industries, and communities thrive.',
    url: 'https://www.commerce.gov/',
    logoSrc: '/images/partnerships/us-department-of-commerce.svg',
    logoAlt: 'U.S. Department of Commerce seal',
    logoSource:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Seal_of_the_United_States_Department_of_Commerce.svg',
    relationshipStatus: 'client-confirmation-required',
  },
  {
    id: 'hud',
    name: 'HUD — U.S. Department of Housing and Urban Development',
    description:
      'Works to expand access to quality affordable housing, strengthen housing opportunities, and support sustainable and inclusive communities across the United States.',
    url: 'https://www.hud.gov/',
    logoSrc: '/images/partnerships/hud.svg',
    logoAlt: 'U.S. Department of Housing and Urban Development seal',
    logoSource:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Seal_of_the_United_States_Department_of_Housing_and_Urban_Development.svg',
    relationshipStatus: 'client-confirmation-required',
  },
  {
    id: 'imcom',
    name: 'IMCOM — Installation Management Command',
    description:
      'Delivers installation support and manages Army infrastructure, facilities, and community services to help maintain quality of life for Soldiers, families, and civilian personnel while supporting Army readiness.',
    url: 'https://www.army.mil/imcom',
    logoSrc: '/images/partnerships/imcom.png',
    logoAlt: 'IMCOM logo',
    logoSource:
      'https://commons.wikimedia.org/wiki/Special:FilePath/United_States_Army_Installation_Management_Command_Logo.png',
    relationshipStatus: 'client-confirmation-required',
  },
  {
    id: 'usace',
    name: 'U.S. Army Corps of Engineers (USACE)',
    description:
      'Provides engineering, construction, infrastructure, and environmental services for military and civilian missions, including water resources management and disaster-risk reduction.',
    url: 'https://www.usace.army.mil/',
    logoSrc: '/images/partnerships/usace.svg',
    logoAlt: 'U.S. Army Corps of Engineers logo',
    logoSource:
      'https://upload.wikimedia.org/wikipedia/commons/3/35/United_States_Army_Corps_of_Engineers_logo.svg',
    relationshipStatus: 'client-confirmation-required',
  },
  {
    id: 'us-army-novo-selo-training-area',
    name: 'U.S. Army — Novo Selo Training Area',
    description:
      'A U.S. Army training facility in Bulgaria that supports military readiness and multinational training, while contributing to cooperation between NATO forces and local communities.',
    url: 'https://www.army.mil/article/294814/novo_selo_training_area_bulgaria_the_intersection_of_readiness_nato_unity_of_purpose_and_community_partnership',
    logoSrc: '/images/partnerships/us-army.svg',
    logoAlt: 'U.S. Army logo',
    logoSource:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Logo_of_the_United_States_Army.svg',
    relationshipStatus: 'client-confirmation-required',
  },
  {
    id: 'nc-department-of-information-technology',
    name: 'North Carolina Department of Information Technology',
    description:
      'Leads technology services and digital capabilities for North Carolina government, including IT infrastructure, cybersecurity, procurement, and support for public-sector agencies.',
    url: 'https://it.nc.gov/',
    logoSrc: '/images/partnerships/nc-department-of-information-technology.png',
    logoAlt: 'North Carolina Department of Information Technology logo',
    logoSource:
      'https://files.nc.gov/dit/dit-logo_0.png?VersionId=hXzat98jbejrN24AhcEkTkX4mhZaJBAO',
    relationshipStatus: 'client-confirmation-required',
  },
  {
    id: 'us-air-forces-in-europe',
    name: 'U.S. Air Forces in Europe',
    description:
      'Serves as the U.S. Air Force component for European and African commands, providing forward-based airpower and infrastructure while working with allies and partners to support regional and global operations.',
    url: 'https://www.usafe.af.mil/',
    logoSrc: '/images/partnerships/us-air-forces-in-europe.svg',
    logoAlt: 'U.S. Air Forces in Europe emblem',
    logoSource:
      'https://commons.wikimedia.org/wiki/Special:FilePath/United_States_Air_Forces_in_Europe.svg',
    relationshipStatus: 'client-confirmation-required',
  },
]
