import type { PricingType } from "@/types"

/** UI shape for a service card. Mapped from backend `Service` (+ optional pricing). */
export interface ServiceCardData {
  id: string
  title: string
  tagline: string
  description: string
  icon: string
  included: string[]
  deliverables: string[]
  turnaround: string
  startingFrom: string
  tiers: ServiceTierData[]
  source: DataSource
}

export interface ServiceTierData {
  type: PricingType
  price: string
  description: string
  deliveryTime: number
  revision: number
}

/** UI shape for a portfolio tile / case study. */
export interface PortfolioItem {
  id: string
  title: string
  category: string
  description: string
  duration: number
  imageUrl: string
  videoUrl: string
  isFeatured: boolean
  serviceId: string
  serviceTitle?: string
  source: DataSource
}

export interface Testimonial {
  id: string
  quote: string
  name: string
  role: string
  company: string
  avatarUrl: string
  rating: number
}

export interface StatItem {
  id: string
  label: string
  value: number
  suffix: string
  decimals?: number
  hint: string
}

export type DataSource = "api" | "static"

export interface DataResult<T> {
  data: T
  source: DataSource
}

/** Re-export the backend contract types so admin screens can keep one import. */
export * from "@/types"
