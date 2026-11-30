"use client"

import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { useMemo, useState } from "react"

import { PortfolioCard } from "@/components/portfolio/portfolio-card"
import { PortfolioDialog } from "@/components/portfolio/portfolio-dialog"
import { Button } from "@/components/ui/button"
import type { PortfolioItem } from "@/lib/types"
import { cn } from "@/lib/utils"

export function PortfolioArchive({ items }: { items: PortfolioItem[] }) {
  const [category, setCategory] = useState("All")
  const [active, setActive] = useState<PortfolioItem | null>(null)
  const reduce = useReducedMotion()

  const categoryOptions = useMemo(
    () => ["All", ...Array.from(new Set(items.map((item) => item.category)))],
    [items],
  )

  const counts = useMemo(() => {
    const map = new Map<string, number>()
    for (const item of items) {
      map.set(item.category, (map.get(item.category) ?? 0) + 1)
    }
    return map
  }, [items])

  const filtered = useMemo(
    () =>
      category === "All"
        ? items
        : items.filter((item) => item.category === category),
    [category, items],
  )

  return (
    <div className="space-y-8">
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {categoryOptions.map((option) => {
          const count = option === "All" ? items.length : (counts.get(option) ?? 0)
          const disabled = count === 0

          return (
            <Button
              key={option}
              type="button"
              size="sm"
              variant={category === option ? "default" : "outline"}
              disabled={disabled}
              onClick={() => setCategory(option)}
              className="shrink-0"
            >
              {option}
              <span
                className={cn(
                  "ml-1 text-xs",
                  category === option
                    ? "text-primary-foreground/70"
                    : "text-muted-foreground",
                )}
              >
                {count}
              </span>
            </Button>
          )
        })}
      </div>

      <motion.div
        layout={!reduce}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {filtered.map((item) => (
            <motion.div
              key={item.id}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.25 }}
            >
              <PortfolioCard item={item} onOpen={() => setActive(item)} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      {filtered.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border/70 py-14 text-center text-sm text-muted-foreground">
          Nothing in this category yet. The next render is already in the queue.
        </p>
      ) : null}

      <PortfolioDialog
        item={active}
        onOpenChange={(open) => {
          if (!open) setActive(null)
        }}
      />
    </div>
  )
}
