import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeftIcon, ArrowRightIcon, CalendarIcon, ClockIcon } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { FinalCta } from "@/components/sections/final-cta"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getPortfolio, getPortfolioItem } from "@/lib/data"
import { formatDuration } from "@/lib/format"

export const revalidate = 60

interface PortfolioDetailPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({
  params,
}: PortfolioDetailPageProps): Promise<Metadata> {
  const { id } = await params
  const item = await getPortfolioItem(id)

  if (!item) {
    return { title: "Project not found" }
  }

  return {
    title: item.title,
    description: item.description,
    alternates: { canonical: `/portfolio/${item.id}` },
    openGraph: {
      title: item.title,
      description: item.description,
      images: [{ url: item.imageUrl }],
    },
  }
}

export default async function PortfolioDetailPage({
  params,
}: PortfolioDetailPageProps) {
  const { id } = await params
  const item = await getPortfolioItem(id)

  if (!item) notFound()

  const all = await getPortfolio()
  const related = all
    .filter((entry) => entry.id !== item.id)
    .sort((a, b) => {
      const score = (value: (typeof all)[number]) =>
        (value.category === item.category ? 2 : 0) + (value.isFeatured ? 1 : 0)
      return score(b) - score(a)
    })
    .slice(0, 3)

  return (
    <>
      <section className="relative overflow-hidden border-b border-border/60 bg-hero-radial">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-grid opacity-15 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_0%,black,transparent)]"
        />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon className="size-4" aria-hidden="true" />
            All work
          </Link>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{item.category}</Badge>
            {item.serviceTitle ? (
              <Badge variant="outline">{item.serviceTitle}</Badge>
            ) : null}
            {item.isFeatured ? (
              <Badge className="bg-accent text-accent-foreground">Featured</Badge>
            ) : null}
          </div>

          <h1 className="mt-4 max-w-3xl font-heading text-4xl leading-[1.05] font-semibold tracking-tight text-balance sm:text-5xl md:text-6xl">
            {item.title}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {item.description}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-5 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <ClockIcon className="size-4" aria-hidden="true" />
              {formatDuration(item.duration)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarIcon className="size-4" aria-hidden="true" />
              Studio project
            </span>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto w-full max-w-6xl space-y-10 px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="overflow-hidden rounded-3xl border border-border/60 bg-black shadow-2xl">
              <video
                controls
                playsInline
                preload="metadata"
                poster={item.imageUrl}
                className="aspect-video w-full"
              >
                <source src={item.videoUrl} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </Reveal>

          <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
            <div className="space-y-4">
              <h2 className="font-heading text-2xl font-semibold tracking-tight">
                The brief
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                {item.description} The goal was a piece that could carry a
                single idea without losing momentum — clear at a glance, rich
                enough to reward a second watch.
              </p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                We handled concept, style frames, animation, sound design and
                final delivery, working directly with the client&apos;s team
                through two structured review rounds. Every export was prepared
                for the formats the campaign actually needed.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <Badge variant="outline">Storyboarding</Badge>
                <Badge variant="outline">Animation</Badge>
                <Badge variant="outline">Sound design</Badge>
                <Badge variant="outline">Delivery kit</Badge>
              </div>
            </div>

            <Card className="h-fit border-border/60 bg-card/60">
              <CardHeader>
                <CardTitle className="text-base">Project snapshot</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Category</span>
                  <span className="font-medium">{item.category}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Runtime</span>
                  <span className="font-medium">{formatDuration(item.duration)}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Service</span>
                  <span className="font-medium">
                    {item.serviceTitle ?? "Studio project"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-muted-foreground">Delivery</span>
                  <span className="font-medium">4K + social cuts</span>
                </div>
                <Link
                  href="/start"
                  className={buttonVariants({
                    variant: "gradient",
                    size: "sm",
                    className: "mt-3 w-full",
                  })}
                >
                  Start a similar project
                  <ArrowRightIcon />
                </Link>
              </CardContent>
            </Card>
          </div>

          <div className="relative aspect-[16/7] overflow-hidden rounded-2xl border border-border/60">
            <Image
              src={item.imageUrl}
              alt={item.title}
              fill
              sizes="(min-width: 1024px) 72rem, 100vw"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/70 to-transparent" />
          </div>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="border-t border-border/60 py-14">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-heading text-2xl font-semibold tracking-tight">
                More from the archive
              </h2>
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
              >
                View all <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((entry) => (
                <Link
                  key={entry.id}
                  href={`/portfolio/${entry.id}`}
                  className="group relative block min-h-[12rem] overflow-hidden rounded-2xl border border-border/60"
                >
                  <Image
                    src={entry.imageUrl}
                    alt={entry.title}
                    fill
                    sizes="(min-width: 1024px) 22rem, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <p className="text-xs text-accent">{entry.category}</p>
                    <p className="font-heading text-base font-semibold">
                      {entry.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <FinalCta />
    </>
  )
}
