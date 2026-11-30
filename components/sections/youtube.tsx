import Image from "next/image"
import Link from "next/link"
import { ArrowUpRightIcon, PlayIcon } from "lucide-react"

import { Reveal } from "@/components/motion/reveal"
import { SectionHeading } from "@/components/sections/section-heading"
import { youtubeReels } from "@/lib/data/static"

export function YoutubeSection() {
  return (
    <section className="relative py-20 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <SectionHeading
              eyebrow="On YouTube"
              title={
                <>
                  Watch the studio <span className="text-gradient">in motion</span>
                </>
              }
              description="Behind-the-scenes breakdowns, finished films and process reels — published every other week."
            />
            <Link
              href="https://www.youtube.com/"
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Visit channel
              <ArrowUpRightIcon className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {youtubeReels.map((reel, index) => (
            <Reveal key={reel.id} delay={index * 0.06}>
              <a
                href={reel.href}
                target="_blank"
                rel="noreferrer noopener"
                className="group block overflow-hidden rounded-2xl border border-border/60 bg-card"
              >
                <div className="relative aspect-video overflow-hidden">
                  <Image
                    src={reel.thumbnail}
                    alt={reel.title}
                    fill
                    sizes="(min-width: 1024px) 22rem, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="inline-flex size-12 items-center justify-center rounded-full bg-background/80 text-foreground backdrop-blur transition-transform group-hover:scale-110">
                      <PlayIcon className="size-5 fill-current" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="absolute right-3 bottom-3 rounded bg-background/80 px-1.5 py-0.5 text-xs font-medium backdrop-blur">
                    {reel.duration}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-heading text-base font-semibold">{reel.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{reel.views}</p>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
