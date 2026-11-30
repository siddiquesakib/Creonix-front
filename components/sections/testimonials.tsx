"use client"

import Autoplay from "embla-carousel-autoplay"
import { useReducedMotion } from "motion/react"
import { QuoteIcon, StarIcon } from "lucide-react"
import { useMemo } from "react"

import { SectionHeading } from "@/components/sections/section-heading"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import type { Testimonial } from "@/lib/types"

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  const reduce = useReducedMotion()
  const plugins = useMemo(
    () => (reduce ? [] : [Autoplay({ delay: 5200, stopOnInteraction: false })]),
    [reduce],
  )

  return (
    <section className="relative overflow-hidden py-20 sm:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-3xl"
      />
      <div className="relative mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          align="center"
          eyebrow="Kind Words"
          title={
            <>
              Trusted by teams who <span className="text-gradient">care about craft</span>
            </>
          }
          description="A few notes from founders, creative directors and creators we have built with."
        />

        <Carousel
          plugins={plugins}
          opts={{ align: "start", loop: true }}
          className="mt-12 px-0 sm:px-10"
        >
          <CarouselContent>
            {testimonials.map((testimonial) => (
              <CarouselItem key={testimonial.id}>
                <figure className="glass rounded-3xl p-7 sm:p-10">
                  <QuoteIcon className="size-8 text-primary/60" aria-hidden="true" />
                  <blockquote className="mt-4 font-heading text-xl leading-relaxed font-medium text-balance sm:text-2xl">
                    “{testimonial.quote}”
                  </blockquote>
                  <div className="mt-4 flex gap-0.5" aria-label={`${testimonial.rating} out of 5 stars`}>
                    {Array.from({ length: testimonial.rating }).map((_, index) => (
                      <StarIcon
                        key={index}
                        className="size-4 fill-amber-400 text-amber-400"
                        aria-hidden="true"
                      />
                    ))}
                  </div>
                  <figcaption className="mt-6 flex items-center gap-3">
                    <Avatar className="size-11">
                      <AvatarImage src={testimonial.avatarUrl} alt={testimonial.name} />
                      <AvatarFallback>{initials(testimonial.name)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium">{testimonial.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {testimonial.role} · {testimonial.company}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden sm:inline-flex" />
          <CarouselNext className="hidden sm:inline-flex" />
        </Carousel>
      </div>
    </section>
  )
}
