import type { Metadata } from "next"
import { Suspense } from "react"

import { AboutSection } from "@/components/sections/about"
import { FinalCta } from "@/components/sections/final-cta"
import { HeroSection } from "@/components/sections/hero"
import { MarqueeSection } from "@/components/sections/marquee"
import { PortfolioBento } from "@/components/sections/portfolio-bento"
import { ProcessSection } from "@/components/sections/process"
import { ServicesSection, ServicesSkeleton } from "@/components/sections/services"
import { StatsSection } from "@/components/sections/stats"
import { TestimonialsSection } from "@/components/sections/testimonials"
import { YoutubeSection } from "@/components/sections/youtube"
import { getPortfolio, getTestimonials } from "@/lib/data"

export const revalidate = 60

export const metadata: Metadata = {
  title: {
    absolute: "Creonix: We Animate Ideas Into Reality",
  },
  description:
    "A cinematic creative studio crafting cartoon animation, motion graphics and brand stories that move audiences across the globe.",
  alternates: { canonical: "/" },
}

export default async function HomePage() {
  const [portfolio, testimonials] = await Promise.all([
    getPortfolio(),
    getTestimonials(),
  ])

  return (
    <>
      <HeroSection />
      <MarqueeSection />
      <StatsSection />
      <Suspense fallback={<ServicesSkeleton />}>
        <ServicesSection />
      </Suspense>
      <AboutSection />
      <PortfolioBento items={portfolio} />
      <YoutubeSection />
      <ProcessSection />
      <TestimonialsSection testimonials={testimonials} />
      <FinalCta />
    </>
  )
}
