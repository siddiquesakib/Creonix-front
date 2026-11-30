import type { PortfolioItem, ServiceCardData, StatItem, Testimonial } from "@/lib/types"
import { listProjects } from "@/lib/api/projects"
import { listServices } from "@/lib/api/services"
import { mapProject, mapService } from "@/lib/api/mappers"
import {
  staticPortfolio,
  staticServices,
  staticStats,
  staticTestimonials,
} from "@/lib/data/static"

/**
 * Public data access. UI components import ONLY from this module.
 * Every getter tries the live API when the endpoint exists, then falls back to
 * the static catalogue so a backend outage never blanks the site.
 */

export async function getServices(): Promise<ServiceCardData[]> {
  try {
    const services = await listServices()
    if (services.length > 0) return services.map(mapService)
  } catch {
    // Backend unavailable or empty: fall through to static content.
  }
  return staticServices
}

export async function getPortfolio(): Promise<PortfolioItem[]> {
  try {
    const projects = await listProjects()
    if (projects.length > 0) return projects.map(mapProject)
  } catch {
    // Backend unavailable or empty: fall through to static content.
  }
  return staticPortfolio
}

export async function getPortfolioItem(
  id: string,
): Promise<PortfolioItem | undefined> {
  const items = await getPortfolio()
  return items.find((item) => item.id === id)
}

export async function getTestimonials(): Promise<Testimonial[]> {
  return staticTestimonials
}

export async function getStats(): Promise<StatItem[]> {
  return staticStats
}

export { staticPortfolio, staticServices, staticStats, staticTestimonials }
