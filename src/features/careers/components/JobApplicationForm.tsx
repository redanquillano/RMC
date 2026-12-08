'use client'

import { useRef, useState, type BaseSyntheticEvent, type ChangeEvent } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { CheckCircle2, FileText, Loader2, Upload, X } from 'lucide-react'
import type { JobPosition } from '@/features/careers/data/positions'
import {
  CAREERS_RESUME_FIELD,
  careersApplicationSchema,
  type CareersApplicationValues,
} from '@/features/careers/schema'
import { MAX_TOTAL_FILE_SIZE } from '@/features/contact/constants'
import { SITE } from '@/lib/site'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { TurnstileWidget } from '@/features/contact/components/TurnstileWidget'

/**
 * Dedicated job application form on the Careers page. This is a SEPARATE
 * submission type from the general contact inquiry form; it posts to
 * `POST /api/careers/apply`. Positions come from the approved server-side
 * `POSITIONS` source; an empty list disables submission. Client validation is
 * UX only — every field + the resume is re-validated server-side.
 */

const FIELD_NAMES = ['fullName', 'email', 'position'] as const
type FieldName = (typeof FIELD_NAMES)[number]

const MAX_RESUME_LABEL_MB = MAX_TOTAL_FILE_SIZE / (1024 * 1024)
const CAREERS_RESUME_ACCEPT = '.pdf,application/pdf'

function validateCareersResume(file: File): string | null {
  if (file.size === 0) return 'The selected resume is empty.'
  if (file.size > MAX_TOTAL_FILE_SIZE) return 'Resume must be 4 MB or smaller.'

  const extension = file.name.split('.').pop()?.toLowerCase()
  if (extension !== 'pdf') return 'Only PDF files can be uploaded.'

  const mime = file.type.toLowerCase()
  if (mime && mime !== 'application/octet-stream' && mime !== 'application/pdf') {
    return 'Only PDF files can be uploaded.'
  }

  return null
}

type Status = { tone: 'idle' | 'error' | 'success'; message: string }

type JobApplicationFormProps = {
  /** Approved listed positions from `getPositions()`. */
  positions: JobPosition[]
  /** Optional preselected position; only honored if it matches a listed position. */
  initialPosition?: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function safeServerMessage(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const message = value.trim()
  if (!message || message.length > 240) return null
  return message
}

export function JobApplicationForm({ positions, initialPosition = '' }: JobApplicationFormProps) {
  const noPositions = positions.length === 0
  const safeInitialPosition =
    initialPosition && positions.some((position) => position.title === initialPosition)
      ? initialPosition
      : ''

  const form = useForm<CareersApplicationValues>({
    resolver: zodResolver(careersApplicationSchema),
    defaultValues: { fullName: '', email: '', position: safeInitialPosition, website: '' },
    mode: 'onBlur',
  })

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [resume, setResume] = useState<File | null>(null)
  const [fileError, setFileError] = useState('')
  const [status, setStatus] = useState<Status>({ tone: 'idle', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

  const resetTurnstile = () => {
    if (!siteKey) return
    setTurnstileToken('')
    setTurnstileReset((value) => value + 1)
  }

  const handleResumeChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? [])
    // A new selection replaces any previously chosen resume.
    if (selected.length === 0) return

    const file = selected[0]!
    const error = validateCareersResume(file)
    if (error) {
      setFileError(error)
      setResume(null)
      event.target.value = ''
      return
    }

    setFileError('')
    setResume(file)
    // allow re-picking the same filename after editing the file on disk
    event.target.value = ''
  }

  const removeResume = () => {
    setResume(null)
    setFileError('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const replaceResume = () => {
    fileInputRef.current?.click()
  }

  const handleReset = () => {
    setSubmitted(false)
    setStatus({ tone: 'idle', message: '' })
    setResume(null)
    setFileError('')
    form.reset({ fullName: '', email: '', position: safeInitialPosition, website: '' })
    if (fileInputRef.current) fileInputRef.current.value = ''
    resetTurnstile()
  }

  const onSubmit = async (values: CareersApplicationValues, event?: BaseSyntheticEvent) => {
    // Guard against double-clicks that land before isSubmitting updates.
    const formElement = event?.target instanceof HTMLFormElement ? event.target : undefined
    if (formElement?.dataset.submitting === 'true') return

    if (noPositions) {
      const message = 'There are currently no open positions. Applications are not being accepted.'
      setStatus({ tone: 'error', message })
      return
    }

    // Client-side checks (server re-validates everything).
    if (!values.position) {
      form.setError('position', {
        type: 'manual',
        message: 'Choose the position you are applying for.',
      })
      form.setFocus('position')
      return
    }

    if (fileError) {
      setStatus({ tone: 'error', message: fileError })
      toast.error('Check your resume', { description: fileError })
      return
    }

    if (!resume) {
      const message = 'Please attach your resume (PDF only).'
      setFileError(message)
      setStatus({ tone: 'error', message })
      toast.error('Resume required', { description: message })
      return
    }

    const resumeError = validateCareersResume(resume)
    if (resumeError) {
      setFileError(resumeError)
      setStatus({ tone: 'error', message: resumeError })
      return
    }

    if (siteKey && !turnstileToken) {
      const message = 'Please complete the security check before submitting.'
      setStatus({ tone: 'error', message })
      toast.error('Security check required', { description: message })
      return
    }

    if (formElement) formElement.dataset.submitting = 'true'
    setStatus({ tone: 'idle', message: '' })

    try {
      const body = new FormData()
      body.set('fullName', values.fullName)
      body.set('email', values.email)
      body.set('position', values.position)
      body.set('website', values.website ?? '')
      body.set('turnstileToken', turnstileToken)
      // The actual resume file; no filename-string/URL substitution.
      body.append(CAREERS_RESUME_FIELD, resume, resume.name)

      const response = await fetch('/api/careers/apply', { method: 'POST', body })
      let payload: unknown = null
      try {
        payload = await response.json()
      } catch {
        payload = null
      }

      const data = isRecord(payload) ? payload : {}

      // Success only after the email service confirms successful submission.
      if (response.ok && data.ok === true) {
        form.reset({ fullName: '', email: '', position: safeInitialPosition, website: '' })
        setResume(null)
        setFileError('')
        setSubmitted(true)
        setStatus({
          tone: 'success',
          message: 'Your application has been submitted successfully.',
        })
        resetTurnstile()
        toast.success('Application submitted', {
          description: 'We received your application and resume.',
        })
        return
      }

      const serverFields = isRecord(data.fields) ? data.fields : {}
      let firstErrorField: FieldName | null = null
      for (const [key, value] of Object.entries(serverFields)) {
        if (!(FIELD_NAMES as readonly string[]).includes(key)) continue
        const message = safeServerMessage(value)
        if (!message) continue
        const field = key as FieldName
        form.setError(field, { type: 'server', message })
        firstErrorField ??= field
      }

      const fallback = `We couldn't submit your application. Please try again or call ${SITE.phone}.`
      // Only trust server messages on validation responses; 500s get a safe fallback.
      const serverMessage = response.status === 400 ? safeServerMessage(data.error) : null
      const message = serverMessage ?? fallback

      // Resume/file errors are surfaced inline on the upload control.
      if (data.code === 'files-invalid' && typeof data.error === 'string') {
        setFileError(data.error)
      }

      setStatus({ tone: 'error', message })
      toast.error('Application not submitted', { description: message })
      if (firstErrorField) form.setFocus(firstErrorField)
      resetTurnstile()
    } catch {
      const message = `We couldn't submit your application. Please try again or call ${SITE.phone}.`
      setStatus({ tone: 'error', message })
      toast.error('Application not submitted', { description: message })
      resetTurnstile()
    } finally {
      if (formElement) delete formElement.dataset.submitting
    }
  }

  const isSubmitting = form.formState.isSubmitting

  if (submitted) {
    return (
      <div className="motion-enter py-2" role="status" aria-live="polite">
        <span className="inline-flex size-11 items-center justify-center rounded-full bg-accent text-primary ring-1 ring-primary/25">
          <CheckCircle2 className="size-5" aria-hidden="true" />
        </span>
        <h3 className="mt-5 text-xl font-semibold tracking-tight">Application submitted</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {'Your application has been submitted successfully. '}
          Thank you for your interest in ROKU Management Consulting. Only those selected for an
          interview will be contacted. For urgent matters, call{' '}
          <a
            href={SITE.phoneHref}
            className="rounded-sm font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {SITE.phone}
          </a>
          .
        </p>
        <Button type="button" variant="outline" className="mt-6 h-10 px-4" onClick={handleReset}>
          Submit another application
        </Button>
      </div>
    )
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="grid gap-5"
        noValidate
        aria-busy={isSubmitting}
        aria-describedby="careers-form-status"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="fullName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Full Name{' '}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    className="h-10"
                    autoComplete="name"
                    maxLength={120}
                    required
                    aria-required="true"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Email Address{' '}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="email"
                    inputMode="email"
                    className="h-10"
                    autoComplete="email"
                    maxLength={254}
                    required
                    aria-required="true"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="position"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Position Applying For{' '}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </FormLabel>
              {noPositions ? (
                <>
                  <Select value="" disabled>
                    <FormControl>
                      <SelectTrigger className="h-10 w-full" aria-required="true" disabled>
                        <SelectValue placeholder="No positions currently available" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent />
                  </Select>
                  <p className="text-sm leading-6 text-muted-foreground" role="status">
                    There are currently no available positions. Applications can&apos;t be submitted
                    right now. Please check back later.
                  </p>
                </>
              ) : (
                <Select value={field.value} onValueChange={field.onChange} required>
                  <FormControl>
                    <SelectTrigger className="h-10 w-full" aria-required="true">
                      <SelectValue placeholder="Choose a position" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {positions.map((position) => (
                      <SelectItem key={position.id} value={position.title}>
                        {position.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-2">
          <Label htmlFor="careers-resume">
            Resume Upload{' '}
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          </Label>
          <Input
            ref={fileInputRef}
            id="careers-resume"
            name={CAREERS_RESUME_FIELD}
            type="file"
            accept={CAREERS_RESUME_ACCEPT}
            onChange={handleResumeChange}
            required
            aria-required="true"
            aria-invalid={fileError ? true : undefined}
            aria-describedby={`careers-resume-hint${fileError ? ' careers-resume-error' : ''}`}
            className="h-auto cursor-pointer py-2 file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-foreground"
          />
          <p id="careers-resume-hint" className="text-xs leading-5 text-muted-foreground">
            Required. PDF only · up to {MAX_RESUME_LABEL_MB} MB. Choose another file to replace, or
            remove it below.
          </p>

          {resume && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-muted/40 px-3 py-2 text-xs">
              <span className="flex min-w-0 items-center gap-2">
                <FileText className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span className="truncate font-medium">{resume.name}</span>
                <span className="shrink-0 text-muted-foreground">
                  {formatFileSize(resume.size)}
                </span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={replaceResume}
                  className="rounded px-1.5 py-0.5 font-medium text-foreground underline-offset-2 transition-colors hover:text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Replace
                </button>
                <button
                  type="button"
                  onClick={removeResume}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="size-3.5" aria-hidden="true" />
                  Remove
                </button>
              </span>
            </div>
          )}

          {fileError && (
            <p id="careers-resume-error" className="text-sm text-destructive">
              {fileError}
            </p>
          )}
        </div>

        {siteKey && (
          <div className="min-h-[65px]">
            <TurnstileWidget
              siteKey={siteKey}
              onVerify={setTurnstileToken}
              resetSignal={turnstileReset}
            />
          </div>
        )}

        {/* Honeypot: hidden from people; bots that fill it are silently ignored. */}
        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor="careers-website">Website</label>
          <input
            id="careers-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...form.register('website')}
          />
        </div>

        <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            We carefully review every application; only those selected for an interview will be
            contacted. See our{' '}
            <Link
              href="/privacy"
              prefetch={false}
              className="rounded-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              Privacy Statement
            </Link>
            .
          </p>
          <Button
            type="submit"
            disabled={isSubmitting || noPositions}
            className="h-11 w-full px-5 sm:w-auto"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Submitting…
              </>
            ) : (
              <>
                <Upload className="size-4" aria-hidden="true" />
                Submit Application
              </>
            )}
          </Button>
        </div>

        <p
          id="careers-form-status"
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className={cn(
            'min-h-5 text-sm',
            status.tone === 'error' ? 'text-destructive' : 'text-muted-foreground'
          )}
        >
          {status.message}
        </p>
      </form>
    </Form>
  )
}
