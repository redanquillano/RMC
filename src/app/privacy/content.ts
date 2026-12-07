/**
 * Privacy statement copy.
 *
 * Adapted from Roku Management Consulting's Privacy Statement (effective
 * May 19, 2026). The legal substance is preserved; website-specific details
 * describe the contact form, email delivery, attachments, Turnstile, and the
 * absence of analytics or a submissions database in this implementation.
 */
export type PrivacyBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'subheading'; text: string }
  | { type: 'list'; items: string[] }

export type PrivacySection = {
  id: string
  title: string
  blocks: PrivacyBlock[]
}

export const PRIVACY = {
  eyebrow: 'Privacy',
  title: 'Privacy Statement',
  effectiveDate: 'May 19, 2026',
  intro:
    'This Privacy Statement explains how Roku Management Consulting, LLC (“RMC,” “we,” “us”) collects, uses, shares, and protects information when you visit www.rokumanagement.com (the “Website”), contact us, or submit information through the Website.',
  contact: {
    email: 'info@rokumanagement.com',
    phone: '804-326-4040',
    phoneHref: 'tel:+18043264040',
    address: '11357 Nuckols Road, Suite 1088, Glen Allen, VA 23059',
  },
  sections: [
    {
      id: 'who-we-are',
      title: '1. Who We Are',
      blocks: [
        {
          type: 'paragraph',
          text: 'This Privacy Statement applies to www.rokumanagement.com (the “Website”), operated by Roku Management Consulting, LLC (“RMC,” “we,” “us”), 11357 Nuckols Road, Suite 1088, Glen Allen, VA 23059. Phone: 804-326-4040. Email: info@rokumanagement.com.',
        },
      ],
    },
    {
      id: 'information-we-collect',
      title: '2. Information We Collect',
      blocks: [
        { type: 'subheading', text: 'Information you provide' },
        {
          type: 'paragraph',
          text: 'When you use the contact form, we collect the information you choose to give us: your name, email address, optional phone number and company, the type of inquiry, your message, and any PDF, DOC, or DOCX attachments you choose to include. When you use the separate Careers application form, we collect your full name, email address, the position you are applying for, and your resume (PDF, DOC, or DOCX). We also receive information you provide when you contact us by email or phone.',
        },
        { type: 'subheading', text: 'Information collected automatically' },
        {
          type: 'paragraph',
          text: 'Our hosting provider may collect standard technical information through server logs, such as IP address, browser type, device information, pages viewed, and referring URL. We do not use advertising or analytics tracking on the Website.',
        },
        { type: 'subheading', text: 'Website security' },
        {
          type: 'paragraph',
          text: 'We use a hidden honeypot field and, when configured, Cloudflare Turnstile to help prevent spam and automated abuse. Turnstile may collect technical information to verify that a visitor is human. Cloudflare processes that information under its own privacy policy.',
        },
      ],
    },
    {
      id: 'how-we-use-information',
      title: '3. How We Use Information',
      blocks: [
        {
          type: 'paragraph',
          text: 'We use information to respond to inquiries, process resume submissions and job applications, operate and secure the Website, understand Website usage, and meet legal obligations. We do not sell personal information.',
        },
        {
          type: 'paragraph',
          text: 'If your contact form submission is delivered, we also attempt to send a confirmation email to the address you provide. This confirmation is a courtesy and is not guaranteed.',
        },
      ],
    },
    {
      id: 'cookies-and-analytics',
      title: '4. Cookies and Analytics',
      blocks: [
        {
          type: 'paragraph',
          text: 'The Website does not use advertising or analytics cookies, and we do not use third-party analytics services.',
        },
        {
          type: 'paragraph',
          text: 'If Cloudflare Turnstile is enabled on the contact form, Cloudflare may set necessary cookies or use similar technologies to distinguish human visitors from automated abuse. These technologies are used for website security, not advertising.',
        },
        {
          type: 'paragraph',
          text: 'You can control or delete cookies through your browser settings. Disabling cookies may prevent the contact form’s security check from working, but the rest of the Website should remain available.',
        },
      ],
    },
    {
      id: 'sharing-of-information',
      title: '5. Sharing of Information',
      blocks: [
        {
          type: 'paragraph',
          text: 'We do not sell or rent your personal information. We share information only with service providers that help us operate the Website and respond to inquiries, including our hosting provider, our email delivery provider (Resend), and our email inbox provider (Microsoft 365/Outlook). If Cloudflare Turnstile is enabled, Cloudflare processes the security check. These providers are bound by confidentiality and data-protection obligations and may use information only to provide services to us.',
        },
        {
          type: 'paragraph',
          text: 'We may also disclose information where required by law, to respond to lawful requests, or to protect our rights, property, or safety.',
        },
        {
          type: 'paragraph',
          text: 'The Website may link to third-party sites, such as our LinkedIn and Facebook pages. Those sites are governed by their own privacy policies, and we encourage you to review them before providing information.',
        },
      ],
    },
    {
      id: 'retention-and-security',
      title: '6. Data Retention and Security',
      blocks: [
        {
          type: 'paragraph',
          text: 'The Website does not maintain a database of contact form submissions or uploaded files. A submission is validated and sent by email to our team; attachments are included in that email and are not retained on the Website.',
        },
        {
          type: 'paragraph',
          text: 'We retain emails and attachments only as long as needed for the purposes above, including to respond to inquiries, meet legal and contractual obligations, and resolve disputes, after which we delete or de-identify them. We use administrative and technical safeguards, including access controls and encryption, to protect information. No method of transmission or storage is completely secure.',
        },
      ],
    },
    {
      id: 'your-choices-and-rights',
      title: '7. Your Choices and Rights',
      blocks: [
        {
          type: 'paragraph',
          text: 'You may request access to, correction of, or deletion of your personal information by contacting us at info@rokumanagement.com or 804-326-4040. We may need to verify your identity before fulfilling a request.',
        },
        {
          type: 'paragraph',
          text: 'Depending on where you live, including residents of Virginia and other states with consumer privacy laws, you may also have the right to:',
        },
        {
          type: 'list',
          items: [
            'Know what personal information we hold about you.',
            'Opt out of the sale or targeted advertising use of your information (we do not engage in either).',
            'Appeal a denial of your request.',
          ],
        },
        {
          type: 'paragraph',
          text: 'We will not discriminate against you for exercising these rights, and we will respond to verified requests within the time required by law.',
        },
      ],
    },
    {
      id: 'childrens-privacy',
      title: "8. Children's Privacy",
      blocks: [
        {
          type: 'paragraph',
          text: 'The Website is not directed to children under 13, and we do not knowingly collect their information. If you believe a child has provided personal information through the Website, contact us and we will delete it.',
        },
      ],
    },
    {
      id: 'changes-to-this-statement',
      title: '9. Changes to This Statement',
      blocks: [
        {
          type: 'paragraph',
          text: 'We may update this Privacy Statement and will post the revised version with a new effective date. The effective date at the top of this page shows when the current version took effect.',
        },
      ],
    },
    {
      id: 'contact-us',
      title: '10. Contact Us',
      blocks: [
        {
          type: 'paragraph',
          text: 'Questions or requests about this Privacy Statement may be sent to our Privacy Contact at info@rokumanagement.com or 804-326-4040, or by mail to Roku Management Consulting, LLC, 11357 Nuckols Road, Suite 1088, Glen Allen, VA 23059.',
        },
      ],
    },
  ] satisfies PrivacySection[],
} as const
