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
      'We understand that effective acquisition and grant management are pivotal to the success of any project in the public and private sectors.',
    description:
      'Regulatory-compliant acquisition planning, source selection, contract administration, grant management, and closeout support for public and private sector programs.',
    image: {
      src: '/images/service-acquisition-support.jpg',
      alt: 'Colleagues reviewing charts and strategy documents during a planning meeting.',
    },
    intro:
      'At Roku Management Consulting, LLC, we understand that effective acquisition and grant management is pivotal to the success of any project in the public and private sectors. Our services are designed to provide comprehensive support from the inception to the conclusion of contracts and grants, ensuring efficiency, compliance, and optimal value for our clients.',
    sections: [
      {
        heading: 'Expertise in Regulatory Compliance and Audit Processes',
        intro:
          'Our team of experienced contract and grant professionals is well-versed in the intricacies of various regulatory frameworks, including the Federal Acquisition Regulation (FAR), Defense Federal Acquisition Regulation Supplement (DFAR), Code of Federal Regulations (CFR), Uniform Guidance (CFR 200), and the Defense Contract Audit Agency (DCAA) audit process. This expertise ensures that all aspects of acquisition and grant management are handled with the highest level of professionalism and adherence to legal standards.',
        items: [],
      },
      {
        heading: 'Full Spectrum of Acquisition Support Services',
        intro: 'Our Acquisition Support Services encompass a wide range of critical functions:',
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
  },
  {
    slug: 'medical-professional-services',
    navLabel: 'Medical Professional Services',
    title: 'Medical Professional Services',
    blurb:
      'Our team delivers medical support across a variety of clinical & administrative areas, ensuring patient care excellence, operational efficiency, & regulatory compliance.',
    description:
      'Clinical and administrative medical staffing, credentialing, compliance, billing and coding, records management, and patient-care support.',
    image: {
      src: '/images/service-medical-professional-services.jpg',
      alt: 'Diverse team of doctors and nurses smiling in a hospital setting.',
    },
    intro:
      'At the heart of a thriving healthcare organization is the reliability and expertise of its Medical Professional Services. Our team is dedicated to delivering exceptional medical support across a variety of clinical and administrative areas, ensuring patient care excellence, operational efficiency, and regulatory compliance. Whether providing direct care or enhancing operational workflows, our medical professionals play a critical role in driving the success of healthcare organizations.',
    sections: [
      {
        heading: 'Technical Capabilities and Services',
        intro:
          'Our Medical Professional Services offer a comprehensive suite of technical capabilities, ensuring that healthcare facilities and practitioners can deliver the highest quality of care and meet stringent medical standards:',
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
      'By combining clinical excellence with operational expertise, our Medical Professional Services empower healthcare providers to focus on what matters most—delivering outstanding patient care.',
  },
  {
    slug: 'human-resources',
    navLabel: 'Human Resources',
    title: 'Human Resources',
    blurb:
      'Our HR personnel are dedicated to ensuring the smooth and efficient operation of all HR functions.',
    description:
      'Full-cycle HR support covering recruitment, onboarding, employee relations, compliance, benefits, performance management, and training.',
    image: {
      src: '/images/service-human-resources.jpg',
      alt: 'Team leader standing with colleagues in a modern office.',
    },
    intro:
      'At the core of any successful organization is a robust Human Resource (HR) department, and our HR personnel are dedicated to ensuring the smooth and efficient operation of all HR functions. From recruitment to policy enforcement, our team is equipped to handle the diverse aspects of human resource management, playing a pivotal role in fostering a productive and compliant workplace environment.',
    sections: [
      {
        heading: 'Technical Capabilities and Services',
        intro:
          'Our HR team possesses a wide range of technical capabilities and services, ensuring comprehensive support for both the organization and its employees:',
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
    ],
  },
  {
    slug: 'information-technology',
    navLabel: 'Information Technology',
    title: 'Information Technology',
    blurb:
      'Our team delivers solutions on time and within budget. They possess a broad range of technical capabilities, making them adept at handling diverse IT challenges',
    description:
      'Secure IT systems, data management, security analysis, NIST and Section 508 compliance, analytics, and full life-cycle project delivery.',
    image: {
      src: '/images/service-information-technology.jpg',
      alt: 'Software developer working at dual monitors in a modern office.',
    },
    intro:
      "At Roku, we pride ourselves on being a team of experienced IT professionals, equipped with advanced skills and capabilities essential for any organization in today's digital landscape. Our commitment is to find the perfect fit for your team, ensuring that your goals are not just met, but exceeded. With agility at our core, we respond promptly to customer needs and challenges, delivering solutions that are both innovative and reliable.",
    sections: [
      {
        heading: 'Technical Excellence and Versatile Expertise',
        intro:
          'Our team of IT experts is renowned for their ability to deliver solutions on time and within budget. They possess a broad range of technical capabilities, making them adept at handling diverse IT challenges:',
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
            title: '508 Accessibility Standards Compliance',
            body: 'Our team ensures compliance scanning, validation, and resolution for 508 accessibility standards.',
          },
          {
            title: 'Data Masking',
            body: 'We are adept at both structured and unstructured data masking, protecting sensitive information effectively.',
          },
        ],
      },
    ],
  },
  {
    slug: 'program-management',
    navLabel: 'Program Management',
    title: 'Program Management',
    blurb:
      'Successful project execution depends on strategic management, and our Program Managers excel at overseeing and synchronizing multiple interrelated projects.',
    description:
      'Program governance, budgeting, resource and stakeholder coordination, risk mitigation, and reporting across interrelated projects.',
    image: {
      src: '/images/service-program-management.jpg',
      alt: 'Program team reviewing plans during a conference-room briefing.',
    },
    intro:
      'At the heart of successful project execution lies the strategic management of multiple, interrelated projects. Our Program Managers excel in this realm, employing a comprehensive approach to oversee and synchronize various projects. Their primary objective is to enhance the overall program by efficiently sharing resources, costs, and activities, thereby driving benefits that transcend individual project scopes.',
    sections: [
      {
        heading: 'Technical Capabilities and Services',
        intro:
          'Our Program Managers are equipped with a wide array of technical capabilities, ensuring effective program execution and management:',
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
  },
]

export function getService(slug: string): Service | undefined {
  return SERVICES.find((service) => service.slug === slug)
}
