import Link from "next/link"
import { ArrowRightIcon, CalendarIcon, MailIcon } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { buttonVariants } from "@/components/ui/button"
import { siteConfig } from "@/lib/site"

export function FinalCta() {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] border border-primary/30 bg-card px-6 py-14 text-center shadow-[0_40px_120px_-40px_var(--primary)] sm:px-12 sm:py-20">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-hero-radial opacity-90"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-grid opacity-15 [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
            />

            <div className="relative mx-auto max-w-2xl space-y-5">
              <p className="text-xs font-semibold tracking-[0.22em] text-accent uppercase">
                Let&apos;s Make Something Move
              </p>
              <h2 className="font-heading text-3xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-4xl md:text-5xl">
                Ready To Bring Your{" "}
                <span className="text-gradient">Ideas To Life?</span>
              </h2>
              <p className="mx-auto max-w-xl text-base leading-relaxed text-muted-foreground">
                Tell us about your project and we&apos;ll reply within 24 hours
                with a creative direction &amp; quote.
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link
                  href="/start"
                  className={buttonVariants({ variant: "gradient", size: "lg" })}
                >
                  Start Your Project
                  <ArrowRightIcon />
                </Link>
                <Link
                  href={siteConfig.calendarUrl}
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  <CalendarIcon />
                  Book a Call
                </Link>
              </div>
              <p className="flex items-center justify-center gap-1.5 pt-2 text-xs text-muted-foreground">
                <MailIcon className="size-3.5" aria-hidden="true" />
                {siteConfig.email}
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
