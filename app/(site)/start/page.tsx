import type { Metadata } from "next"
import {
  BadgeCheckIcon,
  CalendarClockIcon,
  MessageSquareIcon,
  ShieldCheckIcon,
} from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { PageHero } from "@/components/sections/page-hero"
import { StartProjectForm } from "@/components/sections/start-project-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { processSteps } from "@/lib/data/static"

export const metadata: Metadata = {
  title: "Start a Project",
  description:
    "Send a structured project brief to Creonix and get a creative direction and fixed quote within 24 hours.",
  alternates: { canonical: "/start" },
}

const guarantees = [
  {
    icon: MessageSquareIcon,
    title: "Reply in 24 hours",
    description:
      "A real response from the team with an initial direction — not an automated acknowledgement.",
  },
  {
    icon: CalendarClockIcon,
    title: "Fixed timeline",
    description:
      "You get a delivery schedule before work starts, with review points marked clearly.",
  },
  {
    icon: ShieldCheckIcon,
    title: "No surprise invoices",
    description:
      "Scope, price and revision rounds are agreed upfront. Extra rounds are quoted, never billed silently.",
  },
  {
    icon: BadgeCheckIcon,
    title: "Full usage rights",
    description:
      "On final payment you own the delivered masters and every platform-specific export.",
  },
]

export default function StartPage() {
  return (
    <>
      <PageHero
        eyebrow="Start a Project"
        title={
          <>
            Let&apos;s build something{" "}
            <span className="text-gradient">worth watching</span>
          </>
        }
        description="Tell us the goal, the audience and the deadline. We will come back within 24 hours with a direction, a plan and a fixed quote."
      />

      <section className="py-14 sm:py-20">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:px-8">
          <div className="space-y-6">
            <div>
              <h2 className="font-heading text-2xl font-semibold tracking-tight">
                How it starts
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                A short brief is enough. We read every submission ourselves and
                only take on projects we know we can do justice to.
              </p>
            </div>

            <ol className="relative space-y-5 border-l border-border/70 pl-6">
              {processSteps.map((step) => (
                <li key={step.number} className="relative">
                  <span className="absolute top-0 -left-[1.9rem] inline-flex size-6 items-center justify-center rounded-full border border-primary/30 bg-card font-heading text-xs font-semibold">
                    {step.number}
                  </span>
                  <h3 className="font-heading text-base font-semibold">
                    {step.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>

            <div className="grid gap-3 sm:grid-cols-2">
              {guarantees.map((item) => {
                const Icon = item.icon
                return (
                  <Reveal key={item.title}>
                    <Card className="h-full border-border/60 bg-card/60">
                      <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2 text-sm">
                          <Icon className="size-4 text-accent" aria-hidden="true" />
                          {item.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {item.description}
                        </p>
                      </CardContent>
                    </Card>
                  </Reveal>
                )
              })}
            </div>
          </div>

          <StartProjectForm />
        </div>
      </section>
    </>
  )
}
