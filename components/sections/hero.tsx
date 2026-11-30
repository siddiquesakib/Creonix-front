"use client"

import { motion, useReducedMotion } from "motion/react"
import Image from "next/image"
import Link from "next/link"
import { ArrowRightIcon, PlayIcon, SparklesIcon, StarIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"

const heroStats = [
  { value: "500+", label: "Projects" },
  { value: "5.0★", label: "Rating" },
  { value: "40+", label: "Countries" },
]

export function HeroSection() {
  const reduce = useReducedMotion()

  const item = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: reduce ? undefined : { opacity: 1, y: 0 },
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  })

  return (
    <section className="relative overflow-hidden bg-hero-radial">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-grid opacity-20 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_0%,black,transparent)]"
      />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-8 lg:pt-24 lg:pb-28">
        <div className="max-w-xl">
          <motion.div {...item(0)}>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary-foreground/90 backdrop-blur">
              <SparklesIcon className="size-3.5 text-accent" aria-hidden="true" />
              Premium Animation &amp; Motion Studio
            </span>
          </motion.div>

          <motion.h1
            {...item(0.08)}
            className="mt-6 font-heading text-4xl leading-[1.02] font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl"
          >
            We Animate <span className="text-gradient">Ideas</span> Into Reality
          </motion.h1>

          <motion.p
            {...item(0.16)}
            className="mt-6 max-w-lg text-base leading-relaxed text-muted-foreground text-pretty sm:text-lg"
          >
            A cinematic creative studio crafting cartoon animation, motion
            graphics and brand stories that move audiences across the globe.
          </motion.p>

          <motion.div {...item(0.24)} className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/portfolio"
              className={buttonVariants({ variant: "gradient", size: "lg" })}
            >
              View Portfolio
              <ArrowRightIcon />
            </Link>
            <Link
              href="/start"
              className={buttonVariants({ variant: "outline", size: "lg" })}
            >
              Start a Project
            </Link>
          </motion.div>

          <motion.dl
            {...item(0.32)}
            className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-4"
          >
            {heroStats.map((stat) => (
              <div key={stat.label}>
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-heading text-2xl font-semibold tracking-tight">
                  {stat.value}
                </dd>
                <dd className="text-xs tracking-wide text-muted-foreground uppercase">
                  {stat.label}
                </dd>
              </div>
            ))}
          </motion.dl>
        </div>

        <motion.div
          {...item(0.2)}
          className="relative mx-auto w-full max-w-[30rem] lg:max-w-none"
        >
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-[3rem] bg-gradient-to-tr from-primary/40 via-accent/25 to-secondary/30 blur-3xl"
          />

          <motion.div
            animate={reduce ? undefined : { rotate: 360 }}
            transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
            aria-hidden="true"
            className="absolute -inset-3 rounded-[2.6rem] border border-dashed border-primary/25"
          />

          <motion.div
            animate={reduce ? undefined : { y: [0, -14, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="glass relative overflow-hidden rounded-[2rem] p-2 shadow-2xl"
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[1.6rem] bg-gradient-to-br from-primary/30 via-background to-secondary/20">
              <Image
                src="https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?auto=format&fit=crop&w=1200&q=80"
                alt="Abstract 3D character render in violet and cyan"
                fill
                priority
                sizes="(min-width: 1024px) 32rem, (min-width: 640px) 30rem, 100vw"
                className="object-cover opacity-90 mix-blend-screen"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />

              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-2xl border border-border/70 bg-background/70 px-4 py-3 backdrop-blur-md">
                <div>
                  <p className="text-xs text-muted-foreground">Now rendering</p>
                  <p className="font-heading text-sm font-medium">Brand Reel · 4K</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[0.65rem] font-medium text-emerald-300">
                  <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" />
                  LIVE
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div
            animate={reduce ? undefined : { y: [0, 10, 0] }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
            className="absolute -top-4 -left-3 rounded-2xl border border-border/70 bg-popover/90 px-3 py-2 shadow-xl backdrop-blur sm:-left-6"
          >
            <p className="text-[0.65rem] tracking-wide text-muted-foreground uppercase">
              Avg delivery
            </p>
            <p className="font-heading text-lg font-semibold">7 days</p>
          </motion.div>

          <motion.div
            animate={reduce ? undefined : { y: [0, -8, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
            className="absolute -right-2 bottom-16 flex items-center gap-2 rounded-2xl border border-border/70 bg-popover/90 px-3 py-2 shadow-xl backdrop-blur sm:-right-4"
          >
            <PlayIcon className="size-4 text-accent" aria-hidden="true" />
            <div>
              <p className="text-[0.65rem] tracking-wide text-muted-foreground uppercase">
                Studio reel
              </p>
              <p className="font-heading text-sm font-medium">01:24</p>
            </div>
          </motion.div>

          <div className="absolute -top-6 right-4 flex items-center gap-1 rounded-full bg-background/80 px-2.5 py-1 text-xs backdrop-blur">
            <StarIcon className="size-3 fill-amber-400 text-amber-400" aria-hidden="true" />
            <span className="font-medium">5.0</span>
            <span className="text-muted-foreground">/ 180 reviews</span>
          </div>
        </motion.div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent" />
    </section>
  )
}
