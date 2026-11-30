import Image from "next/image"
import Link from "next/link"
import { ArrowRightIcon, CheckIcon, RadioIcon } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { SectionHeading } from "@/components/sections/section-heading"
import { badgeVariants } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { aboutChecklist, disciplines } from "@/lib/data/static"
import { cn } from "@/lib/utils"

export function AboutSection() {
  return (
    <section id="about" className="relative overflow-hidden py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 -left-32 size-80 rounded-full bg-primary/15 blur-3xl"
      />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
        <Reveal className="relative order-2 lg:order-1">
          <div className="relative overflow-hidden rounded-3xl border border-border/60">
            <Image
              src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1400&q=80"
              alt="Creonix studio workspace with animation monitors"
              width={1200}
              height={900}
              sizes="(min-width: 1024px) 36rem, 100vw"
              className="aspect-[4/3] w-full object-cover opacity-90"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/10 to-transparent" />
          </div>

          <div className="animate-float absolute -top-4 right-4 flex items-center gap-2 rounded-2xl border border-border/70 bg-popover/90 px-3 py-2 shadow-xl backdrop-blur">
            <RadioIcon className="size-4 text-emerald-400" aria-hidden="true" />
            <div>
              <p className="text-[0.65rem] tracking-wide text-muted-foreground uppercase">
                Studio Live
              </p>
              <p className="font-heading text-sm font-medium">120fps render</p>
            </div>
          </div>

          <div className="absolute -bottom-6 left-4 max-w-[15rem] rounded-2xl border border-border/70 bg-popover/90 p-4 shadow-xl backdrop-blur">
            <p className="font-heading text-sm font-medium">One senior team</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              From the first style frame to the final export, you work directly
              with the people making the work.
            </p>
          </div>
        </Reveal>

        <div className="order-1 space-y-6 lg:order-2">
          <Reveal>
            <SectionHeading
              eyebrow="About Creonix"
              title={
                <>
                  We Don&apos;t Just Create Designs.{" "}
                  <span className="text-gradient">We Bring Stories To Life.</span>
                </>
              }
              description="Creonix is a cinematic animation studio built for brands that want to be felt, not just seen. We combine character-driven storytelling, design systems and frame-level motion craft to turn a brief into a world people remember."
            />
          </Reveal>

          <Reveal delay={0.08}>
            <ul className="flex flex-wrap gap-2">
              {disciplines.map((discipline) => (
                <li
                  key={discipline}
                  className={cn(
                    badgeVariants({ variant: "outline" }),
                    "h-7 border-border/70 px-3 text-xs",
                  )}
                >
                  {discipline}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.12}>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {aboutChecklist.map((item) => (
                <li key={item} className="flex items-center gap-2 text-sm">
                  <span className="inline-flex size-5 items-center justify-center rounded-full bg-secondary/15 text-secondary">
                    <CheckIcon className="size-3" aria-hidden="true" />
                  </span>
                  <span className="text-muted-foreground">{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.16}>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/start"
                className={buttonVariants({ variant: "gradient", size: "lg" })}
              >
                Start a Project
                <ArrowRightIcon />
              </Link>
              <Link
                href="/about"
                className={buttonVariants({ variant: "outline", size: "lg" })}
              >
                More about us
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
