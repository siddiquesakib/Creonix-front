"use client"

import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { formatDuration } from "@/lib/format"
import type { PortfolioItem } from "@/lib/types"

interface PortfolioDialogProps {
  item: PortfolioItem | null
  onOpenChange: (open: boolean) => void
}

export function PortfolioDialog({ item, onOpenChange }: PortfolioDialogProps) {
  return (
    <Dialog open={Boolean(item)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl">
        {item ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl">{item.title}</DialogTitle>
              <DialogDescription>
                {item.category} · {formatDuration(item.duration)}
                {item.serviceTitle ? ` · ${item.serviceTitle}` : ""}
              </DialogDescription>
            </DialogHeader>
            <div className="overflow-hidden rounded-xl border border-border/60 bg-black">
              <video
                key={item.id}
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
            <p className="text-sm leading-relaxed text-muted-foreground">
              {item.description}
            </p>
            <div className="flex justify-end">
              <Link
                href={`/portfolio/${item.id}`}
                className={buttonVariants({ variant: "gradient", size: "sm" })}
              >
                Open case study
                <ArrowRightIcon />
              </Link>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  )
}
