export type ServiceImage = {
  src: string
  alt: string
}

export type ServiceSectionItem = {
  title: string
  body: string
}

export type ServiceSection = {
  heading: string
  intro?: string
  items: ServiceSectionItem[]
}

export type Service = {
  slug: string
  navLabel: string
  title: string
  blurb: string
  description: string
  image: ServiceImage
  /** Full intro paragraph shown on the service detail page. */
  intro: string
  /** Detail sections shown on the service detail page. */
  sections: ServiceSection[]
  /** Optional closing paragraph after all sections. */
  closing?: string
}

export const SERVICES: Service[] = [
  {
    slug: 'acquisition-support',
    navLabel: 'Acquisition Support',
    title: 'Acquisition/Grants and Agreements Support',
    blurb:
      'Effective acquisition and grant management is the key to project success in both the public and private sectors. Roku Management Consulting, LLC provides end-to-end support to ensure you achieve efficiency, compliance, and best value.',
    description:
      'End-to-end acquisition and grants support, including acquisition planning, source selection, contract administration, regulatory compliance, and closeout.',
    image: {
      src: '/images/service-acquisition-support.jpg',
      alt: 'Colleagues reviewing performance charts and planning documents around a table.',
    },
    intro:
      'Effective acquisition and grant management is the key to project success in both the public and private sectors. Roku Management Consulting, LLC provides end-to-end support to ensure you achieve efficiency, compliance, and best value.',
    sections: [
      {
        heading: 'Expertise in Regulatory Compliance and Audit Processes',
        intro:
          'Our experienced contract and grant professionals are well-versed in the relevant regulations, including the Federal Acquisition Regulation (FAR), Defense Federal Acquisition Regulation Supplement (DFARS), Code of Federal Regulations (CFR), 2 CFR 200 Uniform Guidance, and Defense Contract Audit Agency (DCAA) audit requirements. You get professional, compliant support at every stage.',
        items: [],
      },
      {
        heading: 'Full Spectrum of Acquisition Support Services',
        intro:
          "We support the full acquisition lifecycle, tailoring our approach to each client's unique needs and operating environment—whether you are a government agency, a private business, or a nonprofit. Our capabilities include:",
        items: [
          {
            title: 'Acquisition Planning Support',
            body: 'We assist in developing comprehensive acquisition strategies, ensuring that all phases of procurement are planned effectively to meet your project goals.',
          },
          {
            title: 'Strategic Planning',
            body: 'Our strategic planning services align acquisition activities with your broader organizational objectives, ensuring a cohesive approach to procurement and resource allocation.',
          },
          {
            title: 'Source Selection Support',
            body: 'We provide expert assistance in the source selection process, including the development of evaluation criteria and the assessment of proposals.',
          },
          {
            title: 'Technical and Cost/Price Evaluation Reports',
            body: 'Our team delivers thorough evaluation reports, offering insights into the technical merits and cost-effectiveness of proposals, aiding in informed decision-making.',
          },
          {
            title: 'Best Value Recommendations',
            body: 'We analyze various factors to provide recommendations that encompass not just cost, but also quality, efficiency, and overall value.',
          },
          {
            title: 'Contract Administration Support',
            body: 'From contract award to fulfillment, we offer comprehensive support, ensuring smooth contract management and compliance.',
          },
          {
            title: 'Market Research',
            body: 'Our market research services provide valuable insights into industry trends, pricing, and supplier capabilities, informing effective procurement strategies.',
          },
          {
            title: 'Independent Government Estimate Support',
            body: 'We assist in developing accurate and reliable government estimates, crucial for effective budgeting and cost control.',
          },
          {
            title: 'Contract and Grant Closeout Support',
            body: 'Our team ensures a seamless closeout process, addressing all administrative and compliance aspects to successfully conclude contracts and grants.',
          },
          {
            title: 'Grants and Agreements',
            body: 'We specialize in managing the complexities of grants and agreements, ensuring that funding is utilized effectively and in compliance with stipulated guidelines.',
          },
        ],
      },
    ],
    closing: 'Get in touch to discuss your acquisition and grants support requirements.',
  },
  {
    slug: 'medical-professional-services',
    navLabel: 'Medical Professional Services',
    title: 'Medical Professional Services',
    blurb:
      'Reliable, expert medical support is the foundation of a thriving healthcare organization. Our team delivers outstanding care across clinical and administrative areas, driving excellence in patient care, operational efficiency, and regulatory compliance.',
    description:
      'Clinical and administrative medical staffing, credentialing, compliance, billing and coding, records management, and patient-care support.',
    image: {
      src: '/images/service-medical-professional-services.jpg',
      alt: 'Healthcare professionals in scrubs and white coats standing together in a clinical setting.',
    },
    intro:
      'Reliable, expert medical support is the foundation of a thriving healthcare organization. Our team delivers outstanding care across clinical and administrative areas, driving excellence in patient care, operational efficiency, and regulatory compliance.',
    sections: [
      {
        heading: 'How We Support Healthcare Organizations',
        intro:
          'We provide skilled, credentialed medical personnel and operational support across clinical and administrative areas. Our capabilities include:',
        items: [
          {
            title: 'Clinical Staffing and Support',
            body: 'We provide highly skilled medical professionals, including doctors, nurses, and allied health personnel, ready to serve in a variety of clinical settings. From primary care to specialized fields, our team is equipped to meet the specific needs of hospitals, clinics, and other healthcare facilities.',
          },
          {
            title: 'Patient Care and Safety Protocols',
            body: 'Our staff strictly adhere to all healthcare regulations and safety protocols, ensuring that patient care is not only of the highest quality but also safe and compliant with local, state, and federal guidelines.',
          },
          {
            title: 'Medical Billing and Coding',
            body: 'Accurate billing and coding are crucial for operational efficiency and revenue management. Our team is proficient in handling medical billing, coding, and claim submissions, ensuring compliance with healthcare laws and reducing claim denials or delays.',
          },
          {
            title: 'Healthcare Compliance Management',
            body: 'We meticulously manage compliance with industry standards, including HIPAA regulations, OSHA guidelines, and other healthcare-related laws. Our professionals stay updated on the latest regulatory changes to ensure that healthcare practices remain compliant and avoid legal risks.',
          },
          {
            title: 'Training and Continuing Education',
            body: 'To maintain cutting-edge knowledge and skills, we provide ongoing training and continuing education for our medical professionals. This includes mandatory certifications, specialized skill development, and up-to-date practices in patient care and safety.',
          },
          {
            title: 'Recruitment and Credentialing',
            body: 'We specialize in the recruitment and hiring of medical professionals, ensuring that all personnel are fully credentialed, licensed, and capable of meeting the rigorous demands of the healthcare industry.',
          },
          {
            title: 'Medical Records Management',
            body: 'Efficient and secure handling of patient records is essential. Our professionals are well-versed in electronic medical record (EMR) systems, ensuring that all medical documentation is handled with the highest level of accuracy and security.',
          },
          {
            title: 'Patient Relations and Communication',
            body: 'Building strong patient relationships is essential for improving patient outcomes. Our team focuses on clear communication, compassion, and empathy, ensuring patients receive the best possible care experience.',
          },
          {
            title: 'Continuous Improvement and Innovation',
            body: 'Our medical professionals are dedicated to continuous learning and improvement. We embrace the latest medical advancements and technologies, ensuring our services evolve with the ever-changing landscape of healthcare.',
          },
          {
            title: 'Crisis and Emergency Response Support',
            body: 'In critical situations, we provide rapid, effective medical support to manage emergencies, ensuring patient safety and minimizing disruption to healthcare operations.',
          },
          {
            title: 'Adaptability and Versatility',
            body: 'Beyond these core services, our medical professionals are trained to handle a variety of other responsibilities as needed, offering flexibility and adaptability to the changing dynamics of healthcare organizations.',
          },
        ],
      },
    ],
    closing:
      'By combining clinical excellence with operational expertise, we help healthcare providers focus on what matters most: delivering excellent patient care. Get in touch to discuss your healthcare staffing and support requirements.',
  },
  {
    slug: 'human-resources',
    navLabel: 'Human Resource Generalist',
    title: 'Human Resource Generalist',
    blurb:
      'A good HR function is essential to keeping an organization running smoothly. Our HR team handles everything from recruitment to policy implementation and enforcement, creating a productive and compliant workplace.',
    description:
      'Full-cycle human resource generalist support covering recruitment, onboarding, employee relations, compliance, benefits, performance management, training, and succession planning.',
    image: {
      src: '/images/service-human-resources.jpg',
      alt: 'A professional standing with arms crossed in front of colleagues working at a table.',
    },
    intro:
      'A good HR function is essential to keeping an organization running smoothly. Our HR team handles everything from recruitment to policy implementation and enforcement, creating a productive and compliant workplace.',
    sections: [
      {
        heading: 'How We Support Your Workforce',
        intro:
          'Our HR team supports your organization and its staff throughout the entire employment lifecycle. Our capabilities include:',
        items: [
          {
            title: 'Training and Compliance Management',
            body: 'We meticulously manage and document compliance with mandatory and non-mandatory training, continuing education, and work assessments, including safety and anti-harassment training, professional licensure, and certifications.',
          },
          {
            title: 'Recruitment and Hiring',
            body: 'Our team excels in recruiting, interviewing, and facilitating the hiring of qualified candidates. We collaborate closely with departmental managers to understand and fulfill the specific skills and competencies required for open positions.',
          },
          {
            title: 'Background Checks and Verifications',
            body: 'We conduct thorough background checks and employee eligibility verifications, ensuring the integrity and reliability of our workforce.',
          },
          {
            title: 'Orientation and Recognition Programs',
            body: 'Implementing new hire orientation and employee recognition programs, we foster a welcoming and appreciative work environment.',
          },
          {
            title: 'HR Program Administration',
            body: 'Our personnel adeptly administer and execute a range of HR programs, including compensation, benefits, leave, disciplinary matters, disputes and investigations, performance and talent management, and training and development.',
          },
          {
            title: 'Employee Relations',
            body: 'We handle employment-related inquiries, providing guidance and support to applicants, employees, and supervisors, and addressing complex or sensitive issues with the utmost professionalism.',
          },
          {
            title: 'Disciplinary and Termination Processes',
            body: 'Our team is involved in disciplinary meetings, terminations, and investigations, ensuring fairness and compliance with legal standards.',
          },
          {
            title: 'Regulatory Compliance and Best Practices',
            body: 'We maintain strict compliance with federal, state, and local employment laws and regulations, staying abreast of best practices, regulatory changes, and new technologies in human resources and employment law.',
          },
          {
            title: 'Continuous Learning and Improvement',
            body: 'Our HR personnel are committed to continuous learning, keeping updated with the latest trends and best practices in human resources, talent management, and employment law.',
          },
          {
            title: 'Versatile Role Fulfillment',
            body: 'Beyond these core functions, our HR team is equipped to perform a variety of other duties as needed, adapting to the evolving needs of the organization.',
          },
        ],
      },
      {
        heading: 'Succession Planning Support',
        intro:
          'We help organizations prepare for personnel changes and maintain continuity in essential operations. Our succession planning support covers:',
        items: [
          {
            title: 'Workforce Continuity',
            body: 'We help you prepare for personnel changes and maintain continuity in essential operations.',
          },
          {
            title: 'Critical Role Identification',
            body: 'We help identify the positions and responsibilities that are critical to your operations.',
          },
          {
            title: 'Leadership Development',
            body: 'We support the development of potential future leaders where appropriate.',
          },
          {
            title: 'Knowledge Transfer',
            body: 'We help preserve institutional knowledge and operational expertise during transitions.',
          },
          {
            title: 'Leadership Transitions',
            body: 'We help plan structured leadership transitions when key personnel leave or assume new responsibilities.',
          },
        ],
      },
    ],
    closing: 'Get in touch to discuss your HR requirements.',
  },
  {
    slug: 'information-technology',
    navLabel: 'Information Technology',
    title: 'Information Technology',
    blurb:
      "At Roku, our experienced IT professionals offer the advanced skills any organization needs in today's digital domain. We find the right fit for your team and respond quickly, delivering dependable solutions that meet and exceed your goals.",
    description:
      'Secure IT systems, data management, security analysis, NIST and Section 508 compliance, analytics, and full life-cycle project delivery.',
    image: {
      src: '/images/service-information-technology.jpg',
      alt: 'IT professional working at a dual-monitor workstation.',
    },
    intro:
      "At Roku, our experienced IT professionals offer the advanced skills any organization needs in today's digital domain. We find the right fit for your team and respond quickly, delivering dependable solutions that meet and exceed your goals.",
    sections: [
      {
        heading: 'What We Deliver in IT',
        intro:
          'Our IT experts deliver on time and within budget across a broad range of technical challenges. Our capabilities include:',
        items: [
          {
            title: 'Data Management and IT Systems Implementation',
            body: 'We specialize in managing data and implementing enterprise-wide IT systems, ensuring seamless integration and efficiency.',
          },
          {
            title: 'Risk Assessment and Application Design',
            body: 'Our experts conduct thorough risk assessments, providing recommendations to enhance application design and security.',
          },
          {
            title: 'Security Documentation and C&A Process',
            body: 'We are proficient in developing and managing security documentation throughout the Certification and Accreditation (C&A) process.',
          },
          {
            title: 'Security Analysis',
            body: 'Our team analyzes various security issues, including architectures, firewalls, and network access, ensuring robust protection of data and systems.',
          },
          {
            title: 'Emergency Response and IMS',
            body: 'We implement and integrate knowledge management capabilities tailored for emergency response and Incident Management Structure (IMS).',
          },
          {
            title: 'NIST Compliance',
            body: 'Adherence to National Institute of Standards and Technology (NIST) security requirements is a cornerstone of our approach, ensuring compliance and security.',
          },
          {
            title: 'Emergency Response Application Systems',
            body: 'We design and develop application systems to support emergency response activities, including sophisticated data visualization dashboards.',
          },
          {
            title: 'Full SDLC Project Execution',
            body: 'Our team is skilled in processing project execution for the full System Development Life Cycle (SDLC).',
          },
          {
            title: 'Secure Communications for Health Professionals',
            body: 'We develop and maintain secure communication systems, crucial for health professionals worldwide.',
          },
          {
            title: 'Interoperable and Secure Systems',
            body: 'Our solutions are interoperable, secure, and adaptable, validating critical emergency/response information requirements.',
          },
          {
            title: 'EPLC Expertise',
            body: 'We possess extensive knowledge and compliance expertise in Enterprise Performance Life Cycle (EPLC).',
          },
          {
            title: 'Data Security and Network Availability',
            body: 'Ensuring the security of data exchange and network availability is a key aspect of our service.',
          },
          {
            title: 'Data Analytics and Visualization',
            body: 'We manage data collection, integration, analytics, sharing, and visualization, turning data into actionable insights.',
          },
          {
            title: 'Section 508 Accessibility Compliance',
            body: 'Our team provides Section 508 accessibility scanning, validation, and remediation to help digital products meet federal accessibility requirements.',
          },
          {
            title: 'Data Masking',
            body: 'We are adept at both structured and unstructured data masking, protecting sensitive information effectively.',
          },
        ],
      },
    ],
    closing: 'Contact us to discuss your IT requirements.',
  },
  {
    slug: 'program-management',
    navLabel: 'Program Management',
    title: 'Program Management',
    blurb:
      'Successful programs are all about the strategic management of interrelated projects. Our Program Managers oversee and coordinate projects, sharing resources, costs, and activities to achieve benefits greater than the sum of the individual projects.',
    description:
      'Program governance, budgeting, resource and stakeholder coordination, risk mitigation, and reporting across interrelated projects.',
    image: {
      src: '/images/service-program-management.jpg',
      alt: 'A program team reviewing plans at a whiteboard during a planning session.',
    },
    intro:
      'Successful programs are all about the strategic management of interrelated projects. Our Program Managers oversee and coordinate projects, sharing resources, costs, and activities to achieve benefits greater than the sum of the individual projects.',
    sections: [
      {
        heading: 'How We Support Your Programs',
        intro:
          'Our Program Managers handle daily operations and keep programs progressing smoothly. Their capabilities include:',
        items: [
          {
            title: 'Programmatic and Operations Support',
            body: 'They are adept at daily management activities, ensuring that all programs are progressing smoothly and efficiently.',
          },
          {
            title: 'Program Management Plan Development',
            body: 'Our managers oversee the development and implementation of comprehensive program management plans, including program governance and budgeting.',
          },
          {
            title: 'Resource and Communication Management',
            body: 'They excel in managing resources and communications across all projects, ensuring alignment with stakeholders and optimal resource utilization.',
          },
          {
            title: 'Alignment of Project Deliverables',
            body: "Ensuring that project deliverables are in sync with the overall program goals is a key focus, guaranteeing that each project contributes effectively to the program's objectives.",
          },
          {
            title: 'Coordination of Program Documents',
            body: 'Our managers coordinate all program documents, paying close attention to project interdependencies to maintain a unified approach.',
          },
          {
            title: 'Program Analysis',
            body: 'They conduct thorough program analysis, assessing progress and identifying areas for improvement.',
          },
          {
            title: 'Risk Mitigation and Rollout Strategies',
            body: 'Implementing risk mitigation strategies and developing effective rollout plans are integral parts of their role.',
          },
          {
            title: 'Document and Records Management Support',
            body: 'Our Program Managers provide robust support in document and records management, ensuring organized and accessible program documentation.',
          },
          {
            title: 'Research and Office Procedures Analysis',
            body: 'They engage in research analysis and office procedures analysis, optimizing processes for greater efficiency.',
          },
          {
            title: 'Staffing Management',
            body: 'Managing staffing requirements and allocations across various projects is a critical function they perform.',
          },
          {
            title: 'Automated Database Maintenance',
            body: 'They are skilled in maintaining automated databases, ensuring accurate and up-to-date information management.',
          },
          {
            title: 'Storage and Retrieval Coordination',
            body: 'Our managers coordinate storage and retrieval of program-related information, enhancing accessibility and organization.',
          },
          {
            title: 'Data Entry',
            body: 'They oversee data entry processes, ensuring accuracy and consistency in data management.',
          },
        ],
      },
    ],
    closing: 'Get in touch to discuss your program management requirements.',
  },
  {
    slug: 'curriculum-development-and-training',
    navLabel: 'Curriculum Development and Training',
    title: 'Curriculum Development and Training',
    blurb:
      'Well-designed training turns knowledge into performance. We develop curriculum and deliver training that helps organizations build skills, meet standards, and maintain mission readiness.',
    description:
      'Training needs assessment, curriculum and course development, classroom, virtual, and blended instruction, compliance tracking, and continuous improvement.',
    image: {
      src: '/images/service-curriculum-development-and-training.jpg',
      alt: 'An instructor presenting to seated attendees in a conference room.',
    },
    intro:
      'Well-designed training turns knowledge into performance. We develop curriculum and deliver training that helps organizations build skills, meet standards, and maintain mission readiness.',
    sections: [
      {
        heading: 'How We Build Skills',
        intro:
          'We begin by assessing your training needs, audience, and performance goals, then design learning solutions to match. Our capabilities include:',
        items: [
          {
            title: 'Training Needs Assessment',
            body: 'We assess your training needs, audience, and performance goals.',
          },
          {
            title: 'Curriculum and Course Development',
            body: 'We develop curriculum, course materials, facilitator guides, assessments, and job aids.',
          },
          {
            title: 'Classroom, Virtual, and Blended Learning',
            body: 'We deliver instruction in classroom, virtual, and blended formats.',
          },
          {
            title: 'Regulatory, Certification, and Safety Alignment',
            body: 'We align content with regulatory, certification, and safety requirements.',
          },
          {
            title: 'Participation and Completion Tracking',
            body: 'We track participation, completion, and results so you can document compliance.',
          },
          {
            title: 'Outcome Measurement and Continuous Improvement',
            body: 'After delivery, we gather feedback, measure outcomes, and update materials to keep content current and effective.',
          },
          {
            title: 'Flexible Program Scope',
            body: "Whether you need a single course or a complete training program, we adapt to your timeline, budget, and organization's needs.",
          },
        ],
      },
    ],
    closing: 'Get in touch to talk about your training and curriculum requirements.',
  },
  {
    slug: 'custodial-services',
    navLabel: 'Custodial Services',
    title: 'Custodial Services',
    blurb:
      'A clean, safe, and well-maintained facility is key to productivity, health, and making a good impression. We provide reliable custodial services to government and commercial facilities of all sizes.',
    description:
      'Reliable custodial services for government and commercial facilities, including routine and specialized cleaning, floor care, waste removal, and supply restocking.',
    image: {
      src: '/images/service-custodial-services.jpg',
      alt: 'A cleaning cart with supplies in a tiled commercial hallway.',
    },
    intro:
      'A clean, safe, and well-maintained facility is key to productivity, health, and making a good impression. We provide reliable custodial services to government and commercial facilities of all sizes.',
    sections: [
      {
        heading: 'How We Keep Facilities Clean and Safe',
        intro:
          'We provide reliable custodial services built around your facility, schedule, and standards. Our capabilities include:',
        items: [
          {
            title: 'Routine and Specialized Cleaning',
            body: 'We clean offices, common areas, restrooms, and other facility spaces, including routine and specialized cleaning.',
          },
          {
            title: 'Floor Care',
            body: 'Our custodial services include floor care for your facility.',
          },
          {
            title: 'Trash and Recycling Removal',
            body: 'We remove trash and recycling from your facility.',
          },
          {
            title: 'Supply Restocking',
            body: 'We restock supplies as part of your service plan.',
          },
          {
            title: 'Customized Service Plans',
            body: 'We develop a service plan around your facility, schedule, and standards.',
          },
          {
            title: 'Safety, Sanitation, and Environmental Compliance',
            body: 'We follow safety, sanitation, and environmental requirements, including proper handling of cleaning products and equipment.',
          },
          {
            title: 'Quality Control Inspections',
            body: 'Quality control inspections and attentive communication keep performance consistent.',
          },
          {
            title: 'Flexible Scope and Staffing',
            body: 'We adjust scope and staffing as your needs change.',
          },
        ],
      },
    ],
    closing:
      'The result is a clean, safe environment that lets you focus on your mission. Contact us to discuss your facility service requirements.',
  },
]

export function getService(slug: string): Service | undefined {
  return SERVICES.find((service) => service.slug === slug)
}
