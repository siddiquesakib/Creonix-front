import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { ArrowRightIcon, CheckIcon, QuoteIcon } from "lucide-react"

import { CountUp } from "@/components/motion/count-up"
import { Reveal } from "@/components/motion/reveal"
import { FinalCta } from "@/components/sections/final-cta"
import { PageHero } from "@/components/sections/page-hero"
import { SectionHeading } from "@/components/sections/section-heading"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getStats } from "@/lib/data"
import { aboutChecklist, disciplines, teamMembers, values } from "@/lib/data/static"
import { siteConfig } from "@/lib/site"

export const metadata: Metadata = {
  title: "About",
  description:
    "Creonix is a cinematic animation studio built for brands that want to be felt. Meet the team, the values and the process behind the work.",
  alternates: { canonical: "/about" },
}

export default async function AboutPage() {
  const stats = await getStats()

  return (
    <>
      <PageHero
        eyebrow="About Creonix"
        title={
          <>
            We don&apos;t just create designs.{" "}
            <span className="text-gradient">We bring stories to life.</span>
          </>
        }
        description="A senior, remote-first animation studio partnering with founders, creative directors and creators who care about craft."
      >
        <div className="flex flex-wrap gap-3">
          <Link
            href="/start"
            className={buttonVariants({ variant: "gradient", size: "lg" })}
          >
            Work with us
            <ArrowRightIcon />
          </Link>
          <Link
            href="/portfolio"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            View portfolio
          </Link>
        </div>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <Reveal className="relative">
            <div className="overflow-hidden rounded-3xl border border-border/60">
              <Image
                src="https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1400&q=80"
                alt="Creonix studio workspace with animation monitors"
                width={1200}
                height={900}
                sizes="(min-width: 1024px) 36rem, 100vw"
                className="aspect-[4/3] w-full object-cover opacity-90"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
            </div>
          </Reveal>

          <div className="space-y-6">
            <SectionHeading
              eyebrow="Our story"
              title={
                <>
                  Built for brands that want to be{" "}
                  <span className="text-gradient">felt, not just seen</span>
                </>
              }
              description="Creonix started as a two-person motion lab and grew into a full studio without losing the part that matters: a small senior team that owns every frame. We combine character-driven storytelling, design systems and frame-level motion craft to turn a brief into a world people remember."
            />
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
            <ul className="flex flex-wrap gap-2">
              {disciplines.map((discipline) => (
                <li key={discipline}>
                  <Badge
                    variant="outline"
                    className="h-7 border-border/70 px-3 text-xs"
                  >
                    {discipline}
                  </Badge>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="border-y border-border/60 bg-card/20 py-16 sm:py-20">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              align="center"
              eyebrow="What we believe"
              title={
                <>
                  Three things we refuse to{" "}
                  <span className="text-gradient">compromise</span>
                </>
              }
            />
          </Reveal>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {values.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.08}>
                <Card className="h-full border-border/60 bg-card/60">
                  <CardHeader>
                    <CardTitle className="text-lg">{value.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {value.description}
                    </p>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <SectionHeading
              eyebrow="The team"
              title={
                <>
                  Small by design.{" "}
                  <span className="text-gradient">Senior by default.</span>
                </>
              }
              description="No account layers, no handoffs to juniors. You work directly with the people making the work."
            />
          </Reveal>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {teamMembers.map((member, index) => (
              <Reveal key={member.name} delay={index * 0.06}>
                <Card className="border-border/60 bg-card/60 text-center">
                  <CardContent className="flex flex-col items-center gap-3 py-6">
                    <span className="inline-flex size-16 items-center justify-center rounded-full bg-gradient-to-br from-primary/30 to-accent/20 font-heading text-xl font-semibold ring-1 ring-primary/25">
                      {member.initials}
                    </span>
                    <div>
                      <p className="font-heading font-semibold">{member.name}</p>
                      <p className="text-xs text-muted-foreground">{member.role}</p>
                    </div>
                  </CardContent>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid gap-8 rounded-3xl border border-border/60 bg-card/40 p-8 sm:grid-cols-2 sm:p-10 lg:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.id} className="text-center sm:text-left">
                  <p className="font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
                    <CountUp
                      value={stat.value}
                      suffix={stat.suffix}
                      decimals={stat.decimals}
                      className="text-gradient"
                    />
                  </p>
                  <p className="mt-2 text-sm font-medium">{stat.label}</p>
                  <p className="text-xs text-muted-foreground">{stat.hint}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pb-20">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <figure className="glass rounded-3xl p-8 sm:p-12">
              <QuoteIcon className="size-8 text-primary/60" aria-hidden="true" />
              <blockquote className="mt-4 max-w-3xl font-heading text-xl leading-relaxed font-medium text-balance sm:text-2xl">
                “The best animation does not announce itself. It makes the idea
                impossible to forget. That is the bar we hold every project to.”
              </blockquote>
              <figcaption className="mt-6 text-sm text-muted-foreground">
                {siteConfig.name} studio team
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      <FinalCta />
    </>
  )
}
