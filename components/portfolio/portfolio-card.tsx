"use client"

import { useReducedMotion } from "motion/react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import { PlayIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { formatDuration } from "@/lib/format"
import type { PortfolioItem } from "@/lib/types"
import { cn } from "@/lib/utils"

interface PortfolioCardProps {
  item: PortfolioItem
  featured?: boolean
  onOpen: () => void
}

export function PortfolioCard({ item, featured, onOpen }: PortfolioCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [hovering, setHovering] = useState(false)
  const reduce = useReducedMotion()

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (hovering && !reduce) {
      void video.play().catch(() => {})
    } else {
      video.pause()
      video.currentTime = 0
    }
  }, [hovering, reduce])

  return (
    <button
      type="button"
      onClick={onOpen}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setHovering(true)}
      onBlur={() => setHovering(false)}
      className={cn(
        "group relative block h-full w-full overflow-hidden rounded-2xl border border-border/60 bg-card text-left outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
        featured ? "min-h-[22rem] md:col-span-2 md:row-span-2" : "min-h-[13rem]",
      )}
    >
      <Image
        src={item.imageUrl}
        alt={item.title}
        fill
        sizes={
          featured
            ? "(min-width: 768px) 50vw, 100vw"
            : "(min-width: 768px) 25vw, 100vw"
        }
        className="object-cover transition-transform duration-700 group-hover:scale-105"
      />

      <video
        ref={videoRef}
        aria-hidden="true"
        muted
        loop
        playsInline
        preload="none"
        className={cn(
          "absolute inset-0 size-full object-cover transition-opacity duration-500",
          hovering ? "opacity-100" : "opacity-0",
        )}
      >
        <source src={item.videoUrl} type="video/mp4" />
      </video>

      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent opacity-90" />

      <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
        <Badge variant="secondary" className="backdrop-blur">
          {item.category}
        </Badge>
        <span className="rounded-full bg-background/70 px-2 py-0.5 text-[0.7rem] font-medium backdrop-blur">
          {formatDuration(item.duration)}
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <h3
              className={cn(
                "font-heading font-semibold tracking-tight",
                featured ? "text-2xl sm:text-3xl" : "text-base",
              )}
            >
              {item.title}
            </h3>
            <p
              className={cn(
                "mt-1 text-muted-foreground",
                featured ? "line-clamp-2 max-w-md text-sm" : "line-clamp-1 text-xs",
              )}
            >
              {item.description}
            </p>
          </div>
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-110">
            <PlayIcon className="size-4 fill-current" aria-hidden="true" />
          </span>
        </div>
      </div>

      {item.isFeatured ? (
        <span className="absolute top-14 left-4 rounded-full bg-accent/90 px-2.5 py-1 text-[0.65rem] font-semibold tracking-wide text-accent-foreground uppercase">
          Featured
        </span>
      ) : null}
    </button>
  )
}
