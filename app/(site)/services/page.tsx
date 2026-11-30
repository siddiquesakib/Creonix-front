import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon, CheckIcon, SparklesIcon } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { FinalCta } from "@/components/sections/final-cta"
import { PageHero } from "@/components/sections/page-hero"
import { ServiceFaq } from "@/components/sections/service-faq"
import { ServiceIcon } from "@/components/sections/service-icon"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getServices } from "@/lib/data"
import { formatPrice } from "@/lib/format"

export const revalidate = 60

export const metadata: Metadata = {
  title: "Services",
  description:
    "Cartoon animation, motion graphics, graphic design, logo animation, branding and social content — delivered by a senior studio team.",
  alternates: { canonical: "/services" },
}

export default async function ServicesPage() {
  const services = await getServices()

  return (
    <>
      <PageHero
        eyebrow="Services"
        title={
          <>
            Motion services built to make your{" "}
            <span className="text-gradient">brand move</span>
          </>
        }
        description="Pick a starting point or combine disciplines into a full campaign. Every engagement is scoped clearly, quoted upfront and delivered by the people doing the work."
      >
        <div className="flex flex-wrap gap-3">
          <Link
            href="/start"
            className={buttonVariants({ variant: "gradient", size: "lg" })}
          >
            Start a project
            <ArrowRightIcon />
          </Link>
          <Link
            href="/portfolio"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            See the work
          </Link>
        </div>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="mx-auto w-full max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
          {services.map((service, index) => (
            <Reveal key={service.id} delay={Math.min(index * 0.04, 0.2)}>
              <Card className="overflow-hidden border-border/60 bg-card/60">
                <div className="grid gap-0 lg:grid-cols-[1.15fr_1fr]">
                  <div className="border-b border-border/50 p-6 lg:border-r lg:border-b-0">
                    <CardHeader className="p-0">
                      <div className="mb-4 flex items-center gap-3">
                        <span className="inline-flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/25 to-accent/15 text-primary-foreground ring-1 ring-primary/20">
                          <ServiceIcon icon={service.icon} className="size-5" />
                        </span>
                        <div>
                          <CardTitle className="text-xl">{service.title}</CardTitle>
                          <CardDescription>{service.tagline}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-5 p-0">
                      <p className="text-sm leading-relaxed text-muted-foreground">
                        {service.description}
                      </p>

                      <div className="space-y-2">
                        <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">
                          What&apos;s included
                        </p>
                        <ul className="grid gap-1.5 sm:grid-cols-2">
                          {service.included.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2 text-sm text-muted-foreground"
                            >
                              <CheckIcon
                                className="mt-0.5 size-3.5 shrink-0 text-secondary"
                                aria-hidden="true"
                              />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {service.deliverables.map((item) => (
                          <Badge
                            key={item}
                            variant="outline"
                            className="h-7 border-border/70 px-3 text-xs"
                          >
                            {item}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </div>

                  <div className="flex flex-col gap-4 p-6">
                    <p className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Starting from</span>
                      <span className="font-heading text-lg font-semibold">
                        {service.startingFrom}
                      </span>
                    </p>
                    <p className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Typical turnaround</span>
                      <span className="font-medium">{service.turnaround}</span>
                    </p>

                    {service.tiers.length > 0 ? (
                      <div className="mt-2 space-y-2">
                        <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.18em] text-accent uppercase">
                          <SparklesIcon className="size-3.5" aria-hidden="true" />
                          Packages
                        </p>
                        {service.tiers.map((tier) => (
                          <div
                            key={tier.type}
                            className="flex items-center justify-between rounded-lg border border-border/60 bg-background/40 px-3 py-2"
                          >
                            <div>
                              <p className="text-sm font-medium capitalize">
                                {tier.type.toLowerCase()}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {tier.description} · {tier.deliveryTime} days ·{" "}
                                {tier.revision === -1
                                  ? "Unlimited revisions"
                                  : `${tier.revision} revisions`}
                              </p>
                            </div>
                            <span className="font-heading text-sm font-semibold">
                              {formatPrice(tier.price)}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="rounded-lg border border-border/60 bg-background/40 px-3 py-2 text-xs text-muted-foreground">
                        Custom scoped pricing. Tell us the goal and we&apos;ll
                        send a fixed quote within 24 hours.
                      </p>
                    )}

                    <Link
                      href="/start"
                      className={buttonVariants({
                        variant: "gradient",
                        className: "mt-auto w-full",
                      })}
                    >
                      Enquire about {service.title.toLowerCase()}
                      <ArrowRightIcon />
                    </Link>
                  </div>
                </div>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      <ServiceFaq />
      <FinalCta />
    </>
  )
}
