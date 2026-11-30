import type { ComponentType } from "react"
import { FaLinkedinIn } from "react-icons/fa6"
import {
  SiBehance,
  SiDribbble,
  SiFacebook,
  SiFiverr,
  SiGithub,
  SiInstagram,
  SiUpwork,
  SiYoutube,
} from "react-icons/si"

export interface NavItem {
  label: string
  href: string
}

export interface SocialLink {
  label: string
  href: string
  icon: ComponentType<{ className?: string }>
}

export const siteConfig = {
  name: "Creonix",
  tagline: "We Animate Ideas Into Reality",
  description:
    "A cinematic creative studio crafting animation, motion graphics & brand stories that move the world.",
  email: "hello@creonix.studio",
  phone: "+1 (555) 018-2046",
  location: "Remote-first · Worldwide",
  calendarUrl: "https://cal.com/creonix/discovery",
} as const

export const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
]

export const studioLinks: NavItem[] = [
  { label: "Services", href: "/services" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "About us", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Start a project", href: "/start" },
]

export const socialLinks: SocialLink[] = [
  { label: "Fiverr", href: "https://www.fiverr.com/", icon: SiFiverr },
  { label: "Upwork", href: "https://www.upwork.com/", icon: SiUpwork },
  { label: "YouTube", href: "https://www.youtube.com/", icon: SiYoutube },
  { label: "Facebook", href: "https://www.facebook.com/", icon: SiFacebook },
  { label: "Instagram", href: "https://www.instagram.com/", icon: SiInstagram },
  { label: "LinkedIn", href: "https://www.linkedin.com/", icon: FaLinkedinIn },
  { label: "Dribbble", href: "https://dribbble.com/", icon: SiDribbble },
  { label: "GitHub", href: "https://github.com/", icon: SiGithub },
]

export const platformLinks: SocialLink[] = [
  { label: "Fiverr", href: "https://www.fiverr.com/", icon: SiFiverr },
  { label: "Upwork", href: "https://www.upwork.com/", icon: SiUpwork },
  { label: "YouTube", href: "https://www.youtube.com/", icon: SiYoutube },
  { label: "Facebook", href: "https://www.facebook.com/", icon: SiFacebook },
  { label: "Behance", href: "https://www.behance.net/", icon: SiBehance },
  { label: "Dribbble", href: "https://dribbble.com/", icon: SiDribbble },
]

export const platforms = platformLinks.map((p) => p.label)

export const footerNote = "© 2026 Creonix Studio. All rights reserved."
