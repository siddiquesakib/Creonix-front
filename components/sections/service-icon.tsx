import {
  Clapperboard,
  Fingerprint,
  Palette,
  Play,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from "lucide-react"

import type { ServiceCardData } from "@/lib/types"

const ICONS: Record<string, LucideIcon> = {
  clapperboard: Clapperboard,
  sparkles: Sparkles,
  palette: Palette,
  play: Play,
  fingerprint: Fingerprint,
  smartphone: Smartphone,
}

export function ServiceIcon({
  icon,
  className,
}: {
  icon: ServiceCardData["icon"]
  className?: string
}) {
  const Icon = ICONS[icon] ?? Sparkles
  return <Icon className={className} aria-hidden="true" />
}
