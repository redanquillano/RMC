import { describe, expect, test } from 'vitest'
import {
  buildAutoConfirmationEmail,
  buildNotificationEmail,
  type SubmissionSummary,
} from './emailTemplates'

const submission: SubmissionSummary = {
  type: 'rfp',
  name: 'Ada\r\nBcc: attacker@example.com',
  email: 'ada@example.com',
  phone: '+1 804 555 0100',
  company: 'Analytical <Engines>',
  message: 'We need <script>alert(1)</script> support for an upcoming RFP.',
  createdAt: '2026-11-28T12:00:00.000Z',
}

describe('buildNotificationEmail', () => {
  test('strips CRLF from the subject and sender name', () => {
    const email = buildNotificationEmail(submission, [])

    expect(email.subject).not.toMatch(/[\r\n]/)
    expect(email.subject).toContain('Ada Bcc: attacker@example.com')
    expect(email.text).toContain('Ada Bcc: attacker@example.com')
  })

  test('includes the visitor details, inquiry type, and submission time', () => {
    const email = buildNotificationEmail(submission, [])

    expect(email.text).toContain('Name: Ada Bcc: attacker@example.com')
    expect(email.text).toContain('Email: ada@example.com')
    expect(email.text).toContain('Inquiry type: Request for proposal')
    expect(email.text).toContain('Submitted:')
    expect(email.html).toContain('Inquiry type')
    expect(email.html).toContain('Submitted')
  })

  test('escapes visitor HTML and lists attached files', () => {
    const email = buildNotificationEmail(submission, [
      { filename: 'capability <final>.pdf', sizeBytes: 2 * 1024 * 1024 },
    ])

    expect(email.html).not.toContain('<script>alert(1)</script>')
    expect(email.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(email.html).toContain('Analytical &lt;Engines&gt;')
    expect(email.html).toContain('capability &lt;final&gt;.pdf')
    expect(email.html).toContain('Files are attached to this email.')
    expect(email.html).not.toContain('Download')
    expect(email.text).toContain('Attached files:')
    expect(email.text).toContain('capability <final>.pdf (2.0 MB)')
    expect(email.text).not.toContain('signed links')
    expect(email.text).not.toContain('Submission ID')
  })

  test('clearly identifies resume applications and includes a sanitized position when supplied', () => {
    const email = buildNotificationEmail(
      {
        ...submission,
        type: 'resume',
        position: 'Software\r\nEngineer II <script>alert(1)</script>',
      },
      []
    )

    expect(email.subject).toContain('[Resume Application]')
    expect(email.text).toContain('Inquiry type: Resume Application')
    expect(email.text).toContain(
      'Position applied for: Software Engineer II <script>alert(1)</script>'
    )
    expect(email.html).toContain('Position applied for')
    expect(email.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(email.html).not.toContain('<script>alert(1)</script>')
  })

  test('omits position when it is not supplied', () => {
    const email = buildNotificationEmail({ ...submission, type: 'resume' }, [])

    expect(email.text).not.toContain('Position applied for:')
    expect(email.html).not.toContain('Position applied for')
  })

  test('says no files were attached when the list is empty', () => {
    const email = buildNotificationEmail(submission, [])
    expect(email.text).toContain('Attached files:\nNone')
    expect(email.html).toContain('No files attached.')
  })
})

describe('buildAutoConfirmationEmail', () => {
  test('uses a safe subject and escapes the visitor name', () => {
    const email = buildAutoConfirmationEmail({ type: 'rfp', name: '<b>Ada</b>' })

    expect(email.subject).not.toMatch(/[\r\n]/)
    expect(email.html).toContain('&lt;b&gt;Ada&lt;/b&gt;')
    expect(email.html).not.toContain('<b>Ada</b>')
    expect(email.text).toContain('request for proposal inquiry')
  })

  test('does not promise an interview or response for resume applications', () => {
    const email = buildAutoConfirmationEmail({ type: 'resume', name: 'Ada Lovelace' })

    expect(email.text).toContain('only those selected for an interview will be contacted')
    expect(email.text).not.toContain('will reply within one business day')
    expect(email.html).not.toContain('will reply within one business day')
    expect(email.text).not.toMatch(/shortlisted|hired/i)
  })
})
