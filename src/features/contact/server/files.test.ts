// @vitest-environment node
import { describe, expect, test, vi } from 'vitest'

vi.mock('server-only', () => ({}))

import { MAX_FILE_SIZE, MAX_TOTAL_FILE_SIZE } from '../constants'
import { validateUploadedFiles } from './files'

function file(buffer: Uint8Array, name: string, type: string) {
  const bytes = new Uint8Array(buffer.byteLength)
  bytes.set(buffer)
  return new File([bytes], name, { type })
}

const pdf = Buffer.from('%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF')
const doc = Buffer.concat([
  Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]),
  Buffer.from('mock word document'),
])
const docx = Buffer.concat([
  Buffer.from([0x50, 0x4b, 0x03, 0x04]),
  Buffer.from('[Content_Types].xmlword/document.xml'),
])

describe('validateUploadedFiles', () => {
  test('accepts valid PDF, DOC, and DOCX files', async () => {
    const result = await validateUploadedFiles([
      file(pdf, 'capability.pdf', 'application/pdf'),
      file(doc, 'resume.doc', 'application/msword'),
      file(
        docx,
        'proposal.docx',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ),
    ])

    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.files).toHaveLength(3)
      expect(result.files.map((entry) => entry.mimeType)).toEqual([
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ])
    }
  })

  test('PDF-only mode accepts a genuine PDF by content even with a wrong declared MIME type', async () => {
    const result = await validateUploadedFiles([file(pdf, 'resume.pdf', 'text/plain')], {
      allowedExtensions: ['pdf'],
      ignoreDeclaredMimeType: true,
    })

    expect(result.ok).toBe(true)
    if (result.ok) expect(result.files[0]?.mimeType).toBe('application/pdf')
  })

  test('PDF-only mode rejects DOC and DOCX files', async () => {
    await expect(
      validateUploadedFiles([file(doc, 'resume.doc', 'application/msword')], {
        allowedExtensions: ['pdf'],
        ignoreDeclaredMimeType: true,
      })
    ).resolves.toEqual({ ok: false, message: 'Only PDF files can be uploaded.' })

    await expect(
      validateUploadedFiles(
        [
          file(
            docx,
            'resume.docx',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          ),
        ],
        { allowedExtensions: ['pdf'], ignoreDeclaredMimeType: true }
      )
    ).resolves.toEqual({ ok: false, message: 'Only PDF files can be uploaded.' })
  })

  test('PDF-only mode rejects a renamed non-PDF file', async () => {
    await expect(
      validateUploadedFiles(
        [file(Buffer.from('not actually a pdf'), 'fake.pdf', 'application/pdf')],
        {
          allowedExtensions: ['pdf'],
          ignoreDeclaredMimeType: true,
        }
      )
    ).resolves.toEqual({
      ok: false,
      message: 'The selected file does not appear to be a valid PDF.',
    })
  })

  test('rejects more than three files', async () => {
    const result = await validateUploadedFiles([
      file(pdf, 'a.pdf', 'application/pdf'),
      file(pdf, 'b.pdf', 'application/pdf'),
      file(pdf, 'c.pdf', 'application/pdf'),
      file(pdf, 'd.pdf', 'application/pdf'),
    ])
    expect(result).toEqual({ ok: false, message: 'Please upload no more than 3 files.' })
  })

  test('rejects an oversize file before reading it', async () => {
    const result = await validateUploadedFiles([
      file(new Uint8Array(MAX_FILE_SIZE + 1), 'large.pdf', 'application/pdf'),
    ])
    expect(result).toEqual({ ok: false, message: 'Each file must be 10 MB or smaller.' })
  })

  test('rejects attachments that exceed the combined size limit', async () => {
    const largePdf = Buffer.concat([
      Buffer.from('%PDF-1.7'),
      Buffer.alloc(MAX_TOTAL_FILE_SIZE / 2 + 1),
    ])
    const result = await validateUploadedFiles([
      file(largePdf, 'a.pdf', 'application/pdf'),
      file(largePdf, 'b.pdf', 'application/pdf'),
    ])
    expect(result).toEqual({
      ok: false,
      message: `Attachments must total ${MAX_TOTAL_FILE_SIZE / (1024 * 1024)} MB or less.`,
    })
  })

  test('rejects a disallowed extension', async () => {
    const result = await validateUploadedFiles([
      file(Buffer.from('hello'), 'notes.txt', 'text/plain'),
    ])
    expect(result).toEqual({ ok: false, message: 'Only PDF, DOC, or DOCX files can be uploaded.' })
  })

  test('rejects a mismatched MIME type', async () => {
    const result = await validateUploadedFiles([file(pdf, 'a.pdf', 'application/msword')])
    expect(result).toEqual({
      ok: false,
      message: 'One of the selected files does not match its file type.',
    })
  })

  test('rejects a file whose contents do not match its extension', async () => {
    const result = await validateUploadedFiles([
      file(Buffer.from('not actually a pdf'), 'fake.pdf', 'application/pdf'),
    ])
    expect(result).toEqual({
      ok: false,
      message: 'One of the selected files does not appear to be a valid PDF, DOC, or DOCX file.',
    })
  })

  test('rejects an empty file', async () => {
    const result = await validateUploadedFiles([
      file(Buffer.alloc(0), 'empty.pdf', 'application/pdf'),
    ])
    expect(result).toEqual({ ok: false, message: 'One of the selected files is empty.' })
  })

  test('sanitizes traversal characters and diacritics in attachment names', async () => {
    const result = await validateUploadedFiles([
      file(pdf, '../../My Résumé.pdf', 'application/pdf'),
    ])
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.files[0].displayName).toBe('My-Resume.pdf')
    }
  })
})
