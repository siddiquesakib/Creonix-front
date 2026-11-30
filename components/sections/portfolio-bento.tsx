"use client"

import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import Link from "next/link"
import { useMemo, useState } from "react"
import { ArrowRightIcon } from "lucide-react"

import { PortfolioCard } from "@/components/portfolio/portfolio-card"
import { PortfolioDialog } from "@/components/portfolio/portfolio-dialog"
import { SectionHeading } from "@/components/sections/section-heading"
import { Button, buttonVariants } from "@/components/ui/button"
import type { PortfolioItem } from "@/lib/types"
import { cn } from "@/lib/utils"

export function PortfolioBento({ items }: { items: PortfolioItem[] }) {
  const [category, setCategory] = useState("All")
  const [active, setActive] = useState<PortfolioItem | null>(null)
  const reduce = useReducedMotion()

  const categoryOptions = useMemo(
    () => ["All", ...Array.from(new Set(items.map((item) => item.category)))],
    [items],
  )

  const filtered = useMemo(
    () =>
      category === "All"
        ? items
        : items.filter((item) => item.category === category),
    [category, items],
  )

  return (
    <section id="work" className="relative py-20 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="Selected Work"
            title={
              <>
                A cinematic{" "}
                <span className="text-gradient">bento of motion-rich stories</span>
              </>
            }
            description="Brand films, character animation and product motion built for screens of every size. Hover to preview, click to watch."
          />
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Explore the full archive
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="no-scrollbar mt-8 flex gap-2 overflow-x-auto pb-1">
          {categoryOptions.map((option) => (
            <Button
              key={option}
              type="button"
              size="sm"
              variant={category === option ? "default" : "outline"}
              onClick={() => setCategory(option)}
              className="shrink-0"
            >
              {option}
            </Button>
          ))}
        </div>

        <motion.div
          layout={!reduce}
          className="mt-6 grid auto-rows-[13rem] grid-cols-1 gap-4 md:grid-cols-4"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {filtered.map((item) => {
              const featured = item.isFeatured && category === "All"
              return (
                <motion.div
                  key={item.id}
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.3 }}
                  className={cn(featured && "md:col-span-2 md:row-span-2")}
                >
                  <PortfolioCard
                    item={item}
                    featured={featured}
                    onOpen={() => setActive(item)}
                  />
                </motion.div>
              )
            })}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 ? (
          <p className="mt-10 text-center text-sm text-muted-foreground">
            No projects in this category yet. The studio is rendering the next one.
          </p>
        ) : null}

        <div className="mt-10 flex justify-center">
          <Link
            href="/portfolio"
            className={buttonVariants({ variant: "outline", size: "lg" })}
          >
            Explore the full archive
            <ArrowRightIcon />
          </Link>
        </div>
      </div>

      <PortfolioDialog
        item={active}
        onOpenChange={(open) => {
          if (!open) setActive(null)
        }}
      />
    </section>
  )
}
