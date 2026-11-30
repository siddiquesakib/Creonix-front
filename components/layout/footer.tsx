import Link from "next/link"

import { siteConfig, socialLinks, studioLinks, footerNote } from "@/lib/site"

export function Footer() {
  return (
    <footer className="border-t border-border/70 bg-background/60">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="relative inline-flex size-7 items-center justify-center">
              <span className="absolute inset-0 rounded-full bg-gradient-to-br from-primary via-accent to-secondary opacity-90 blur-[1px]" />
              <span className="absolute inset-[3px] rounded-full bg-background" />
              <span className="relative size-2 rounded-full bg-gradient-to-br from-accent to-secondary" />
            </span>
            <span className="font-heading text-lg font-semibold tracking-tight">
              {siteConfig.name}
            </span>
          </Link>
          <p className="max-w-sm text-sm text-muted-foreground">{siteConfig.description}</p>
          <a
            href={`mailto:${siteConfig.email}`}
            className="inline-block text-sm text-foreground underline-offset-4 hover:underline"
          >
            {siteConfig.email}
          </a>
        </div>

        <nav className="space-y-3">
          <p className="font-heading text-sm font-semibold">Studio</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {studioLinks.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="transition-colors hover:text-foreground">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-3">
          <p className="font-heading text-sm font-semibold">Find us on</p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            {socialLinks.slice(0, 4).map((item) => (
              <li key={item.label}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 transition-colors hover:text-foreground"
                >
                  <item.icon className="size-4" aria-hidden="true" />
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="flex gap-2 pt-2">
            {socialLinks.slice(4).map((item) => (
              <a
                key={item.label}
                href={item.href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={item.label}
                className="inline-flex size-8 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
              >
                <item.icon className="size-4" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-4 py-4 text-xs text-muted-foreground sm:px-6 lg:px-8">
          <p>{footerNote}</p>
          <p className="hidden sm:block">{siteConfig.location}</p>
        </div>
      </div>
    </footer>
  )
}
