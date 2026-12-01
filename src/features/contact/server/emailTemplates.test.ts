import { describe, expect, test } from 'vitest'
import {
  buildAutoConfirmationEmail,
  buildNotificationEmail,
  type SubmissionSummary,
} from './emailTemplates'

const submission: SubmissionSummary = {
  id: 'sub-1',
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

  test('escapes visitor HTML and includes signed file links', () => {
    const email = buildNotificationEmail(
      submission,
      [
        {
          filename: 'capability <final>.pdf',
          sizeBytes: 2 * 1024 * 1024,
          url: 'https://files.example.test/signed?token=a&b=c',
        },
      ],
      true
    )

    expect(email.html).not.toContain('<script>alert(1)</script>')
    expect(email.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(email.html).toContain('Analytical &lt;Engines&gt;')
    expect(email.html).toContain('capability &lt;final&gt;.pdf')
    expect(email.html).toContain('token=a&amp;b=c')
    expect(email.html).toContain('One or more files could not be uploaded')
    expect(email.text).toContain('Files (signed links expire in 7 days):')
    expect(email.text).toContain('2.0 MB')
  })

  test('says no files were uploaded when the list is empty', () => {
    const email = buildNotificationEmail(submission, [])
    expect(email.text).toContain('Files (signed links expire in 7 days):\nNone')
    expect(email.html).toContain('No files uploaded.')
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
})
