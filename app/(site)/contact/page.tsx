import type { Metadata } from "next"
import Link from "next/link"
import {
  CalendarIcon,
  ClockIcon,
  MailIcon,
  MapPinIcon,
  MessageSquareIcon,
} from "lucide-react"

import { ContactForm } from "@/components/sections/contact-form"
import { PageHero } from "@/components/sections/page-hero"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { siteConfig, socialLinks } from "@/lib/site"

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Tell Creonix about your animation or motion project. We reply within 24 hours with next steps and a creative direction.",
  alternates: { canonical: "/contact" },
}

const fastFacts = [
  {
    icon: MailIcon,
    label: "Email",
    value: siteConfig.email,
    href: `mailto:${siteConfig.email}`,
  },
  {
    icon: ClockIcon,
    label: "Response time",
    value: "Within 24 hours, Mon–Fri",
  },
  {
    icon: MapPinIcon,
    label: "Location",
    value: siteConfig.location,
  },
  {
    icon: CalendarIcon,
    label: "Prefer a call?",
    value: "Book a free 30-min discovery call",
    href: siteConfig.calendarUrl,
  },
]

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={
          <>
            Tell us what you&apos;re making.{" "}
            <span className="text-gradient">We&apos;ll help it move.</span>
          </>
        }
        description="A few lines are enough to start. Send a brief, a rough idea or just a reference you love — we will come back with a direction and a fixed quote."
      />

      <section className="py-14 sm:py-20">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div className="space-y-4">
            <Card className="border-border/60 bg-card/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MessageSquareIcon className="size-4 text-accent" aria-hidden="true" />
                  Fast facts
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {fastFacts.map((fact) => {
                  const Icon = fact.icon
                  const content = (
                    <>
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary-foreground ring-1 ring-primary/15">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs tracking-wide text-muted-foreground uppercase">
                          {fact.label}
                        </p>
                        <p className="truncate text-sm font-medium">{fact.value}</p>
                      </div>
                    </>
                  )

                  return fact.href ? (
                    <a
                      key={fact.label}
                      href={fact.href}
                      target={fact.href.startsWith("http") ? "_blank" : undefined}
                      rel={fact.href.startsWith("http") ? "noreferrer noopener" : undefined}
                      className="flex items-center gap-3 rounded-lg p-1 transition-colors hover:bg-muted/50"
                    >
                      {content}
                    </a>
                  ) : (
                    <div key={fact.label} className="flex items-center gap-3 p-1">
                      {content}
                    </div>
                  )
                })}
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/60">
              <CardHeader>
                <CardTitle className="text-base">Not ready for a brief?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Browse the portfolio first, or use the project starter to send
                  a structured brief with budget and timeline in one go.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href="/start"
                    className={buttonVariants({ variant: "gradient", size: "sm" })}
                  >
                    Start a project
                  </Link>
                  <Link
                    href="/portfolio"
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    View portfolio
                  </Link>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 bg-card/60">
              <CardHeader>
                <CardTitle className="text-base">Find us online</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={social.label}
                    className="inline-flex size-9 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                  >
                    <social.icon className="size-4" />
                  </a>
                ))}
              </CardContent>
            </Card>
          </div>

          <ContactForm />
        </div>
      </section>
    </>
  )
}
