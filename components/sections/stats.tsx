import { CountUp } from "@/components/motion/count-up"
import { Reveal } from "@/components/motion/reveal"
import { getStats } from "@/lib/data"

export async function StatsSection() {
  const stats = await getStats()

  return (
    <section className="relative py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="grid gap-8 rounded-3xl border border-border/60 bg-card/40 p-8 backdrop-blur sm:grid-cols-2 sm:p-10 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.id} className="text-center sm:text-left">
                <p className="font-heading text-4xl font-semibold tracking-tight sm:text-5xl">
                  <CountUp
                    value={stat.value}
                    suffix={stat.suffix}
                    decimals={stat.decimals}
                    className="text-gradient"
                  />
                </p>
                <p className="mt-2 text-sm font-medium">{stat.label}</p>
                <p className="text-xs text-muted-foreground">{stat.hint}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
