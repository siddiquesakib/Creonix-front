import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { PortfolioArchive } from "@/components/portfolio/portfolio-archive"
import { FinalCta } from "@/components/sections/final-cta"
import { PageHero } from "@/components/sections/page-hero"
import { buttonVariants } from "@/components/ui/button"
import { getPortfolio } from "@/lib/data"

export const revalidate = 60

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Selected brand films, cartoon animation, motion graphics and social content from the Creonix studio archive.",
  alternates: { canonical: "/portfolio" },
}

export default async function PortfolioPage() {
  const items = await getPortfolio()

  return (
    <>
      <PageHero
        eyebrow="Portfolio"
        title={
          <>
            Work that moves,{" "}
            <span className="text-gradient">frame by frame</span>
          </>
        }
        description="A living archive of films, stings, explainers and character animation. Filter by discipline, hover for a preview, open a case study for the full story."
      >
        <Link
          href="/start"
          className={buttonVariants({ variant: "gradient", size: "lg" })}
        >
          Make something like this
          <ArrowRightIcon />
        </Link>
      </PageHero>

      <section className="py-14 sm:py-16">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <PortfolioArchive items={items} />
        </div>
      </section>

      <FinalCta />
    </>
  )
}
