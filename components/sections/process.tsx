import { Reveal } from "@/components/motion/reveal"
import { SectionHeading } from "@/components/sections/section-heading"
import { processSteps } from "@/lib/data/static"

export function ProcessSection() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <SectionHeading
            align="center"
            eyebrow="How It Works"
            title={
              <>
                From spark to screen: <span className="text-gradient">in 3 steps</span>
              </>
            }
            description="A clear, low-friction process with reviews at every milestone — no black boxes, no last-minute surprises."
          />
        </Reveal>

        <div className="relative mt-14">
          <div
            aria-hidden="true"
            className="absolute top-8 right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent md:block"
          />
          <div className="grid gap-8 md:grid-cols-3">
            {processSteps.map((step, index) => (
              <Reveal key={step.number} delay={index * 0.1} className="relative">
                <div className="flex flex-col items-center text-center">
                  <span className="relative z-10 inline-flex size-16 items-center justify-center rounded-full border border-primary/30 bg-card font-heading text-lg font-semibold shadow-[0_0_40px_-10px_var(--primary)]">
                    {step.number}
                  </span>
                  <h3 className="mt-5 font-heading text-xl font-semibold">{step.title}</h3>
                  <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                  <p className="mt-3 text-xs tracking-wide text-secondary uppercase">
                    {step.detail}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
