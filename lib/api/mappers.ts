import type { Project, Service } from "@/types"
import type { PortfolioItem, ServiceCardData } from "@/lib/types"
import { PLACEHOLDER_VIDEOS } from "@/lib/data/media"

const ICON_BY_KEYWORD: Array<[RegExp, string]> = [
  [/cartoon|character|2d/i, "clapperboard"],
  [/motion/i, "sparkles"],
  [/graphic|design/i, "palette"],
  [/logo/i, "play"],
  [/brand/i, "fingerprint"],
  [/social|content/i, "smartphone"],
]

function iconFor(title: string) {
  return (
    ICON_BY_KEYWORD.find(([pattern]) => pattern.test(title))?.[1] ?? "sparkles"
  )
}

function hashIndex(value: string, length: number) {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash * 31 + value.charCodeAt(i)) % 100000
  }
  return hash % length
}

/** Backend `Service` (list shape, no pricing) → UI card shape. */
export function mapService(service: Service): ServiceCardData {
  return {
    id: service.id,
    title: service.title,
    tagline: service.subTitle,
    description: service.description,
    icon: iconFor(service.title),
    included: service.whatsIncluded,
    deliverables: service.projectExamples,
    turnaround: "Scoped per project",
    startingFrom: "Custom quote",
    tiers: [],
    source: "api",
  }
}

/** Backend `Project` → UI portfolio item. The backend has no video field. */
export function mapProject(project: Project, index = 0): PortfolioItem {
  return {
    id: project.id,
    title: project.title,
    category: project.category,
    description: project.description,
    duration: project.duration,
    imageUrl: project.imageUrl,
    videoUrl:
      PLACEHOLDER_VIDEOS[
        (hashIndex(project.id, PLACEHOLDER_VIDEOS.length) + index) %
          PLACEHOLDER_VIDEOS.length
      ],
    isFeatured: project.isFeatured,
    serviceId: project.serviceId,
    serviceTitle: project.service?.title,
    source: "api",
  }
}
