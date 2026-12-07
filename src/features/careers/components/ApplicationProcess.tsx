const APPLICATION_POLICY =
  'Thank you to all candidates for submitting their resumes. While we carefully review each application, only those selected for an interview will be contacted. We aim to match your skills with the most suitable opportunities as they arise.'

const APPLICATION_STEPS = [
  'Explore the available positions.',
  'Review the job description PDF, if provided.',
  'Select Apply Now.',
  'Complete the Careers application form and attach your resume (PDF, DOC, or DOCX).',
  'Submit your application.',
]

export function ApplicationProcess() {
  return (
    <section
      className="section-pad border-t border-border/70 bg-muted/25"
      aria-labelledby="how-to-apply-title"
    >
      <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
        <div className="max-w-xl" data-reveal="">
          <h2 id="how-to-apply-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
            How to Apply
          </h2>
          <div aria-hidden="true" className="gold-rule mt-5" />
          <p className="mt-5 text-base leading-7 text-muted-foreground">{APPLICATION_POLICY}</p>
        </div>

        <ol className="grid gap-3" data-reveal-group="">
          {APPLICATION_STEPS.map((step, index) => (
            <li
              key={step}
              data-reveal=""
              className="grid grid-cols-[auto_1fr] items-start gap-4 rounded-2xl border border-border/70 bg-card/70 p-4 sm:p-5"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-primary ring-1 ring-primary/20">
                {index + 1}
              </span>
              <span className="pt-0.5 text-sm leading-6 text-foreground">{step}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
