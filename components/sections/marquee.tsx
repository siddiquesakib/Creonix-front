import { platformLinks } from "@/lib/site"

export function MarqueeSection() {
  const items = [...platformLinks, ...platformLinks]

  return (
    <section
      aria-label="Platforms we work with"
      className="border-y border-border/60 bg-card/30 py-6"
    >
      <p className="mb-5 text-center text-xs font-medium tracking-[0.2em] text-muted-foreground uppercase">
        Loved by creators across every platform
      </p>
      <div className="marquee-pause relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-background to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-background to-transparent"
        />
        <ul className="animate-marquee flex w-max items-center gap-10 px-6 sm:gap-16">
          {items.map((item, index) => (
            <li
              key={`${item.label}-${index}`}
              aria-hidden={index >= platformLinks.length}
              className="flex items-center gap-2.5 text-muted-foreground/80 transition-colors hover:text-foreground"
            >
              <item.icon className="size-5" aria-hidden="true" />
              <span className="font-heading text-lg font-medium tracking-tight">
                {item.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
