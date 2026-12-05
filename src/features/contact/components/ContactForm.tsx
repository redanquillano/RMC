'use client'

import { useRef, useState, type BaseSyntheticEvent, type ChangeEvent } from 'react'
import Link from 'next/link'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { CheckCircle2, FileText, Loader2, Upload, X } from 'lucide-react'
import {
  FILE_ACCEPT,
  INQUIRY_TYPES,
  MAX_FILES,
  MAX_TOTAL_FILE_SIZE,
  validateSelectedFiles,
} from '@/features/contact/constants'
import { contactFormSchema, type ContactFormValues } from '@/features/contact/schema'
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
import { Textarea } from '@/components/ui/textarea'
import { TurnstileWidget } from './TurnstileWidget'

const DEFAULT_VALUES: ContactFormValues = {
  type: 'consultation',
  name: '',
  email: '',
  phone: '',
  company: '',
  position: '',
  message: '',
  website: '',
}

const FIELD_NAMES = ['type', 'name', 'email', 'phone', 'company', 'position', 'message'] as const
type FieldName = (typeof FIELD_NAMES)[number]

type ContactFormProps = {
  initialValues?: ContactFormValues
  positionNotice?: boolean
}

type Status = {
  tone: 'idle' | 'error' | 'success'
  message: string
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

export function ContactForm({
  initialValues = DEFAULT_VALUES,
  positionNotice = false,
}: ContactFormProps) {
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: initialValues,
    mode: 'onBlur',
  })
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const [fileError, setFileError] = useState('')
  const [status, setStatus] = useState<Status>({ tone: 'idle', message: '' })
  const [submitted, setSubmitted] = useState(false)
  const [submittedResume, setSubmittedResume] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileReset, setTurnstileReset] = useState(0)
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY

  const resetTurnstile = () => {
    if (!siteKey) return
    setTurnstileToken('')
    setTurnstileReset((value) => value + 1)
  }

  const handleFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? [])
    const error = validateSelectedFiles(selected)

    if (error) {
      setFileError(error)
      setFiles([])
      event.target.value = ''
      return
    }

    setFileError('')
    setFiles(selected)
  }

  const removeFile = (index: number) => {
    setFiles((previous) => previous.filter((_, currentIndex) => currentIndex !== index))
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleReset = () => {
    setSubmitted(false)
    setSubmittedResume(false)
    setStatus({ tone: 'idle', message: '' })
    setFiles([])
    setFileError('')
    form.reset(initialValues)
    if (fileInputRef.current) fileInputRef.current.value = ''
    resetTurnstile()
  }

  const onSubmit = async (values: ContactFormValues, event?: BaseSyntheticEvent) => {
    // Guard against double-clicks that land before react-hook-form updates
    // isSubmitting and disables the button. The form element is the one piece
    // of state both synchronous submit handlers share.
    const formElement = event?.target instanceof HTMLFormElement ? event.target : undefined
    if (formElement?.dataset.submitting === 'true') return

    if (fileError) {
      setStatus({ tone: 'error', message: fileError })
      toast.error('Check your attachments', { description: fileError })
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
      body.set('type', values.type)
      body.set('name', values.name)
      body.set('email', values.email)
      body.set('phone', values.phone ?? '')
      body.set('company', values.company ?? '')
      body.set('position', values.type === 'resume' ? (values.position ?? '') : '')
      body.set('message', values.message)
      body.set('website', values.website ?? '')
      body.set('turnstileToken', turnstileToken)
      files.forEach((file) => body.append('files', file))

      const response = await fetch('/api/contact', { method: 'POST', body })
      let payload: unknown = null
      try {
        payload = await response.json()
      } catch {
        payload = null
      }

      const data = isRecord(payload) ? payload : {}

      if (response.ok && data.ok === true) {
        const isResume = values.type === 'resume'
        form.reset(initialValues)
        setFiles([])
        setFileError('')
        setSubmitted(true)
        setSubmittedResume(isResume)
        setStatus({
          tone: 'success',
          message: isResume
            ? 'Your resume has been submitted successfully. Thank you for your interest in ROKU Management Consulting.'
            : "Thank you. Your message has been received — we'll reply within one business day.",
        })
        resetTurnstile()
        toast.success(isResume ? 'Resume submitted' : 'Message sent', {
          description: isResume
            ? 'Thank you for your interest. Only those selected for an interview will be contacted.'
            : "Thanks for reaching out. We'll reply within one business day.",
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

      const fallback = `We couldn't send your message. Please try again or call ${SITE.phone}.`
      const serverMessage = response.status === 400 ? safeServerMessage(data.error) : null
      const message = serverMessage ?? fallback

      setStatus({ tone: 'error', message })
      toast.error('Message not sent', { description: message })
      if (firstErrorField) form.setFocus(firstErrorField)
      resetTurnstile()
    } catch {
      const message = `We couldn't send your message. Please try again or call ${SITE.phone}.`
      setStatus({ tone: 'error', message })
      toast.error('Message not sent', { description: message })
      resetTurnstile()
    } finally {
      if (formElement) delete formElement.dataset.submitting
    }
  }

  const isSubmitting = form.formState.isSubmitting
  const inquiryType = useWatch({ control: form.control, name: 'type' })
  const isResume = inquiryType === 'resume'

  if (submitted) {
    return (
      <div className="motion-enter py-2" role="status" aria-live="polite">
        <span className="inline-flex size-11 items-center justify-center rounded-full bg-accent text-primary ring-1 ring-primary/25">
          <CheckCircle2 className="size-5" aria-hidden="true" />
        </span>
        <h3 className="mt-5 text-xl font-semibold tracking-tight">
          {submittedResume
            ? 'Your resume has been submitted successfully.'
            : 'Thank you for reaching out.'}
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {submittedResume
            ? 'Thank you for your interest in ROKU Management Consulting. Only those selected for an interview will be contacted.'
            : "Your message is with our team. We'll reply within one business day."}{' '}
          For urgent matters, call{' '}
          <a
            href={SITE.phoneHref}
            className="rounded-sm font-medium text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {SITE.phone}
          </a>
          .
        </p>
        <Button type="button" variant="outline" className="mt-6 h-10 px-4" onClick={handleReset}>
          Send another message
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
        aria-describedby="contact-form-status"
      >
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Inquiry type{' '}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </FormLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <FormControl>
                  <SelectTrigger className="h-10 w-full" aria-required="true">
                    <SelectValue placeholder="Choose an inquiry type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {INQUIRY_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Name{' '}
                  <span className="text-destructive" aria-hidden="true">
                    *
                  </span>
                </FormLabel>
                <FormControl>
                  <Input {...field} className="h-10" autoComplete="name" maxLength={120} required />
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
                  Email{' '}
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
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Phone <span className="font-normal text-muted-foreground">(optional)</span>
                </FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type="tel"
                    inputMode="tel"
                    className="h-10"
                    autoComplete="tel"
                    maxLength={40}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  Company <span className="font-normal text-muted-foreground">(optional)</span>
                </FormLabel>
                <FormControl>
                  <Input {...field} className="h-10" autoComplete="organization" maxLength={160} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {isResume && (
          <div className="grid gap-2">
            {positionNotice && (
              <p
                className="rounded-lg border border-primary/20 bg-accent px-3 py-2 text-sm leading-6 text-foreground"
                role="status"
              >
                The requested position is not currently advertised. You can still submit your resume
                for consideration for future opportunities, or contact us about the situation.
              </p>
            )}
            <FormField
              control={form.control}
              name="position"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Position applied for{' '}
                    <span className="font-normal text-muted-foreground">(optional)</span>
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      className="h-10"
                      autoComplete="organization-title"
                      maxLength={160}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Message{' '}
                <span className="text-destructive" aria-hidden="true">
                  *
                </span>
              </FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  rows={6}
                  className="min-h-32"
                  maxLength={5000}
                  required
                  placeholder="Tell us about your goals, timeline, and the support you need."
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid gap-2">
          <Label htmlFor="contact-files">
            Attach files <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            ref={fileInputRef}
            id="contact-files"
            name="files"
            type="file"
            multiple
            accept={FILE_ACCEPT}
            onChange={handleFiles}
            aria-invalid={fileError ? true : undefined}
            aria-describedby={`contact-files-hint${fileError ? ' contact-files-error' : ''}`}
            className="h-auto cursor-pointer py-2 file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-foreground"
          />
          <p id="contact-files-hint" className="text-xs leading-5 text-muted-foreground">
            PDF, DOC, or DOCX · up to {MAX_FILES} files · {MAX_TOTAL_FILE_SIZE / (1024 * 1024)} MB
            total
          </p>

          {files.length > 0 && (
            <ul className="mt-1 grid gap-1.5" aria-label="Selected files">
              {files.map((file, index) => (
                <li
                  key={`${file.name}-${file.size}-${index}`}
                  className="flex items-center justify-between gap-3 rounded-md border border-border bg-muted/40 px-3 py-2 text-xs"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <FileText className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
                    <span className="truncate">{file.name}</span>
                    <span className="shrink-0 text-muted-foreground">
                      {formatFileSize(file.size)}
                    </span>
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    data-slot="button"
                    data-variant="ghost"
                    className="rounded p-0.5 text-muted-foreground transition-[color,transform] duration-200 ease-out hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.985]"
                  >
                    <X className="size-3.5" aria-hidden="true" />
                    <span className="sr-only">Remove {file.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}

          {fileError && (
            <p id="contact-files-error" className="text-sm text-destructive">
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

        <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
          <label htmlFor="contact-website">Website</label>
          <input
            id="contact-website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            {...form.register('website')}
          />
        </div>

        <div className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            {isResume
              ? 'We carefully review every resume; only those selected for an interview will be contacted.'
              : 'We reply within one business day.'}{' '}
            See our{' '}
            <Link
              href="/privacy"
              prefetch={false}
              className="rounded-sm font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              Privacy Statement
            </Link>
            .
          </p>
          <Button type="submit" disabled={isSubmitting} className="h-11 w-full px-5 sm:w-auto">
            {isSubmitting ? (
              <>
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Sending…
              </>
            ) : (
              <>
                <Upload className="size-4" aria-hidden="true" />
                {isResume ? 'Submit application' : 'Submit inquiry'}
              </>
            )}
          </Button>
        </div>

        <p
          id="contact-form-status"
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
