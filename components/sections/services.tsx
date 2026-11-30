import Link from "next/link"
import { ArrowRightIcon, CheckIcon } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { SectionHeading } from "@/components/sections/section-heading"
import { ServiceIcon } from "@/components/sections/service-icon"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { getServices } from "@/lib/data"

export async function ServicesSection() {
  const services = await getServices()

  return (
    <section id="services" className="relative py-20 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="What We Do"
              title={
                <>
                  Services tailored for{" "}
                  <span className="text-gradient">visual storytellers</span>
                </>
              }
              description="From a single logo sting to a complete brand universe, every project is hand-crafted by a senior creative."
            />
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              All services <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <Reveal key={service.id} delay={Math.min(index * 0.06, 0.3)}>
              <Card className="group relative h-full overflow-hidden border-border/60 bg-card/60">
                <div
                  aria-hidden="true"
                  className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                />
                <CardHeader>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="inline-flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-primary/25 to-accent/15 text-primary-foreground ring-1 ring-primary/20">
                      <ServiceIcon icon={service.icon} className="size-5" />
                    </span>
                    <Badge variant="outline" className="text-[0.65rem]">
                      {service.startingFrom}
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{service.title}</CardTitle>
                  <CardDescription>{service.tagline}</CardDescription>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col gap-4">
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {service.description}
                  </p>
                  <ul className="space-y-1.5">
                    {service.included.slice(0, 3).map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm">
                        <CheckIcon
                          className="mt-0.5 size-3.5 shrink-0 text-secondary"
                          aria-hidden="true"
                        />
                        <span className="text-muted-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter className="mt-auto justify-between border-border/50 bg-transparent">
                  <Link
                    href="/services"
                    className="inline-flex items-center gap-1.5 text-sm font-medium transition-colors hover:text-accent"
                  >
                    Explore service
                    <ArrowRightIcon className="size-4" aria-hidden="true" />
                  </Link>
                  <span className="text-xs text-muted-foreground">{service.turnaround}</span>
                </CardFooter>
              </Card>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function ServicesSkeleton() {
  return (
    <section className="py-20 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="mt-4 h-10 w-2/3 max-w-lg" />
        <Skeleton className="mt-3 h-4 w-full max-w-xl" />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-72 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </section>
  )
}
