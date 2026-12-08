export type SolutionRelatedService = {
  /** Current service title; linked to its service detail page. */
  name: string
  slug: string
}

export type Solution = {
  heading: string
  body: string
  /** Related services for this solution; names link to current service routes. */
  relatedServices: SolutionRelatedService[]
}

/**
 * Approved content from the client-provided Solutions page document.
 * Related-service titles follow the current service architecture.
 */
export const SOLUTIONS_PAGE = {
  title: 'Solutions That Deliver Results',
  intro:
    'We bring deep expertise and a strong focus on results to help government and commercial organizations solve real operational problems. Our solutions bring together the services you need to achieve tangible outcomes: compliant acquisitions, a ready workforce, reliable technology, well-run programs, skilled people, and safe sites.',
  solutions: [
    {
      heading: 'Compliant, Cost-Effective Acquisition',
      body: "Strong acquisition and grant management protects your budget and your mission. We provide end-to-end support from planning through closeout, including source selection support, evaluation reports, best-value recommendations, market research, and independent government estimates. We're well-versed in FAR, DFARS, Uniform Guidance, and DCAA audit requirements, so your contracts and grants will be compliant and audit-ready.",
      relatedServices: [
        { name: 'Acquisition/Grants and Agreements Support', slug: 'acquisition-support' },
      ],
    },
    {
      heading: 'A Workforce Ready for the Mission',
      body: 'The right people, supported in the right way, are the key to performance. We recruit and credential the right professionals, conduct background checks and eligibility verifications, and manage HR programs, training, and compliance. For healthcare organizations, we add a medical element that improves patient care, patient safety, and regulatory compliance. You end up with a ready, compliant team that can deliver straight away and adapt as your requirements change.',
      relatedServices: [
        { name: 'Human Resource Generalist', slug: 'human-resources' },
        { name: 'Medical Professional Services', slug: 'medical-professional-services' },
      ],
    },
    {
      heading: 'Secure, Reliable Technology',
      body: 'Technology should enable your mission, not impede it. We implement and manage enterprise systems, turn data into insight, and build security in at every stage in accordance with NIST. We conduct risk assessments, meet Section 508 requirements, build secure, interoperable systems, and deliver reliable solutions on time and on budget.',
      relatedServices: [{ name: 'Information Technology', slug: 'information-technology' }],
    },
    {
      heading: 'Programs That Stay on Track',
      body: 'Complex programs work when the projects that make them up work together. We manage and coordinate projects, share resources and costs, and ensure deliverables align with program objectives. The right level of governance, appropriate risk management, and good documentation build stakeholder confidence and keep the program on track.',
      relatedServices: [{ name: 'Program Management', slug: 'program-management' }],
    },
    {
      heading: 'Skilled Teams and Sustained Readiness',
      body: 'Training turns knowledge into performance. We assess your needs, develop the curriculum and course materials, and deliver the training in classroom, virtual, and blended formats. We track participation and results so you can document compliance and then update the content to keep it current. The outcome is a team with the skills to meet the standards and maintain mission readiness.',
      relatedServices: [
        {
          name: 'Curriculum Development and Training',
          slug: 'curriculum-development-and-training',
        },
      ],
    },
    {
      heading: 'Clean, Safe, Well-Maintained Facilities',
      body: "A clean, safe environment supports productivity, health, and the organization's image. We provide reliable cleaning services to your specifications, schedule, and standards. We conduct quality control inspections and can adjust the scope of work as your requirements change.",
      relatedServices: [{ name: 'Custodial Services', slug: 'custodial-services' }],
    },
  ] satisfies Solution[],
  closing: {
    heading: 'Let Us Build Your Solution',
    body: "Every organization is different, so get in touch to talk through your objectives, and we'll put together the services that suit your particular requirements in terms of mission, budget, and timescale.",
  },
} as const
