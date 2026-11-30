import type {
  PortfolioItem,
  ServiceCardData,
  StatItem,
  Testimonial,
} from "@/lib/types"
import type { PortfolioCategory } from "@/lib/data/media"
import { PORTFOLIO_CATEGORIES, PLACEHOLDER_VIDEOS } from "@/lib/data/media"

const image = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1600&q=80`
const avatar = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=160&h=160&q=80`

export const staticServices: ServiceCardData[] = [
  {
    id: "static-cartoon-animation",
    title: "Cartoon Animation",
    tagline: "Characters that carry the story",
    description:
      "Hand-crafted 2D and 3D character animation built around a storyboard, a voice track and a rhythm your audience remembers.",
    icon: "clapperboard",
    included: [
      "Character design & turnarounds",
      "Storyboarding and animatics",
      "2D / 3D animation",
      "Lip sync and expression pass",
      "Custom background art",
      "Sound design & mix",
    ],
    deliverables: [
      "30–90s animated short",
      "4K master + social cuts",
      "Character style guide",
      "Project source files",
    ],
    turnaround: "2–4 weeks",
    startingFrom: "From $1,200",
    tiers: [
      { type: "BASIC", price: "1200", description: "One character, 30 seconds", deliveryTime: 14, revision: 2 },
      { type: "STANDARD", price: "2400", description: "Full scene, 60 seconds", deliveryTime: 21, revision: 3 },
      { type: "PREMIUM", price: "4200", description: "Series-ready episode, 90 seconds", deliveryTime: 28, revision: -1 },
    ],
    source: "static",
  },
  {
    id: "static-motion-graphics",
    title: "Motion Graphics",
    tagline: "Design in motion, frame by frame",
    description:
      "Kinetic type, product beats and lush transitions that turn a flat deck into a premium visual system.",
    icon: "sparkles",
    included: [
      "Concept and style frames",
      "Kinetic typography",
      "Product & UI animation",
      "Transitions and lower thirds",
      "Custom sound design",
      "Brand-safe colour grade",
    ],
    deliverables: [
      "15–60s motion piece",
      "Transparent overlays",
      "Platform-specific exports",
      "Editable project file",
    ],
    turnaround: "7–14 days",
    startingFrom: "From $800",
    tiers: [
      { type: "BASIC", price: "800", description: "15s social loop", deliveryTime: 7, revision: 2 },
      { type: "STANDARD", price: "1600", description: "30s brand piece", deliveryTime: 10, revision: 3 },
      { type: "PREMIUM", price: "2900", description: "60s campaign film", deliveryTime: 14, revision: -1 },
    ],
    source: "static",
  },
  {
    id: "static-graphic-design",
    title: "Graphic Design",
    tagline: "A visual language that scales",
    description:
      "Campaign collateral, decks and social systems designed with the same cinematic eye we bring to motion.",
    icon: "palette",
    included: [
      "Art direction",
      "Campaign key visuals",
      "Social template system",
      "Pitch deck design",
      "Print-ready production",
      "Asset handoff guide",
    ],
    deliverables: [
      "Master key visual",
      "Template pack",
      "Print & digital exports",
      "Usage documentation",
    ],
    turnaround: "5–10 days",
    startingFrom: "From $600",
    tiers: [
      { type: "BASIC", price: "600", description: "One key visual", deliveryTime: 5, revision: 2 },
      { type: "STANDARD", price: "1200", description: "Campaign kit", deliveryTime: 8, revision: 3 },
      { type: "PREMIUM", price: "2200", description: "Full visual system", deliveryTime: 12, revision: -1 },
    ],
    source: "static",
  },
  {
    id: "static-logo-animation",
    title: "Logo Animation",
    tagline: "The five seconds people remember",
    description:
      "A signature logo sting with custom timing, sound and transparent exports for every channel.",
    icon: "play",
    included: [
      "Logo preparation",
      "Storyboard & timing",
      "3D or 2D animation",
      "Custom audio sting",
      "Alpha channel export",
      "Vertical & square variants",
    ],
    deliverables: [
      "5–10s logo sting",
      "Transparent ProRes",
      "MP4 + GIF exports",
      "Audio stem",
    ],
    turnaround: "5–7 days",
    startingFrom: "From $450",
    tiers: [
      { type: "BASIC", price: "450", description: "Clean 5s sting", deliveryTime: 5, revision: 2 },
      { type: "STANDARD", price: "900", description: "Custom 8s sting + audio", deliveryTime: 7, revision: 3 },
      { type: "PREMIUM", price: "1600", description: "3D sting + full kit", deliveryTime: 10, revision: -1 },
    ],
    source: "static",
  },
  {
    id: "static-branding-design",
    title: "Branding Design",
    tagline: "Identity with a pulse",
    description:
      "Strategy, identity and motion guidelines that make a brand feel coherent before the first video plays.",
    icon: "fingerprint",
    included: [
      "Brand strategy workshop",
      "Logo & identity system",
      "Type & colour palette",
      "Motion identity guidelines",
      "Stationery & templates",
      "Launch asset kit",
    ],
    deliverables: [
      "Brand book (PDF)",
      "Logo suite",
      "Motion guidelines",
      "Launch toolkit",
    ],
    turnaround: "3–5 weeks",
    startingFrom: "From $2,500",
    tiers: [
      { type: "BASIC", price: "2500", description: "Core identity", deliveryTime: 21, revision: 2 },
      { type: "STANDARD", price: "4500", description: "Identity + motion", deliveryTime: 28, revision: 3 },
      { type: "PREMIUM", price: "7800", description: "Full brand universe", deliveryTime: 35, revision: -1 },
    ],
    source: "static",
  },
  {
    id: "static-social-content",
    title: "Social Content",
    tagline: "Made for the scroll",
    description:
      "Short-form edits, motion captions and thumbnail systems built to hold attention on every platform.",
    icon: "smartphone",
    included: [
      "Hook & script pass",
      "Short-form editing",
      "Motion captions",
      "Thumbnail design",
      "Aspect ratio adaptation",
      "Publishing-ready exports",
    ],
    deliverables: [
      "Four short-form edits",
      "Vertical + square cuts",
      "Thumbnail pack",
      "Caption style guide",
    ],
    turnaround: "3–7 days",
    startingFrom: "From $500",
    tiers: [
      { type: "BASIC", price: "500", description: "Two shorts", deliveryTime: 3, revision: 2 },
      { type: "STANDARD", price: "950", description: "Four shorts + thumbnails", deliveryTime: 5, revision: 3 },
      { type: "PREMIUM", price: "1800", description: "Monthly content pack", deliveryTime: 7, revision: -1 },
    ],
    source: "static",
  },
]

export const staticPortfolio: PortfolioItem[] = [
  {
    id: "static-aurora-brand-film",
    title: "Aurora — Brand Film",
    category: "Brand",
    description:
      "A 90-second launch film for a light-tech brand: liquid typography, prismatic gradients and a score that builds to a single luminous reveal.",
    duration: 84,
    imageUrl: image("photo-1618005182384-a83a8bd57fbe"),
    videoUrl: PLACEHOLDER_VIDEOS[0],
    isFeatured: true,
    serviceId: "static-branding-design",
    serviceTitle: "Branding Design",
    source: "static",
  },
  {
    id: "static-pixel-pals",
    title: "Pixel Pals — Episode 03",
    category: "Cartoon",
    description:
      "A character-led mini episode with expressive 2D rigs, hand-painted backgrounds and a warm, playful sound bed.",
    duration: 128,
    imageUrl: image("photo-1618336753974-aae8e04506aa"),
    videoUrl: PLACEHOLDER_VIDEOS[1],
    isFeatured: false,
    serviceId: "static-cartoon-animation",
    serviceTitle: "Cartoon Animation",
    source: "static",
  },
  {
    id: "static-nimbus-explainer",
    title: "Nimbus AI — Product Explainer",
    category: "Explainer",
    description:
      "A crisp 45-second explainer that turns a complex AI workflow into three simple, human moments.",
    duration: 45,
    imageUrl: image("photo-1634017839464-5c339ebe3cb4"),
    videoUrl: PLACEHOLDER_VIDEOS[2],
    isFeatured: false,
    serviceId: "static-motion-graphics",
    serviceTitle: "Motion Graphics",
    source: "static",
  },
  {
    id: "static-verde-identity",
    title: "Studio Verde — Identity Motion",
    category: "Motion",
    description:
      "An identity system in motion: organic transitions, botanical line work and a flexible grid for every screen.",
    duration: 32,
    imageUrl: image("photo-1558655146-9f40138edfeb"),
    videoUrl: PLACEHOLDER_VIDEOS[3],
    isFeatured: false,
    serviceId: "static-branding-design",
    serviceTitle: "Branding Design",
    source: "static",
  },
  {
    id: "static-lumen-sting",
    title: "Lumen Co. — Logo Sting",
    category: "Brand",
    description:
      "A five-second signature sting built from a single beam of light. Designed for broadcast, web and out-of-home.",
    duration: 6,
    imageUrl: image("photo-1626785774573-4b799315345d"),
    videoUrl: PLACEHOLDER_VIDEOS[4],
    isFeatured: false,
    serviceId: "static-logo-animation",
    serviceTitle: "Logo Animation",
    source: "static",
  },
  {
    id: "static-reel-riot",
    title: "Reel Riot — Social Kit",
    category: "Social",
    description:
      "A modular short-form package with motion captions, punch-ins and a thumbnail system built for daily publishing.",
    duration: 15,
    imageUrl: image("photo-1561070791-2526d30994b5"),
    videoUrl: PLACEHOLDER_VIDEOS[5],
    isFeatured: false,
    serviceId: "static-social-content",
    serviceTitle: "Social Content",
    source: "static",
  },
  {
    id: "static-hyperloop-3d",
    title: "Hyperloop — 3D Launch",
    category: "3D",
    description:
      "A photoreal 3D launch sequence: machined surfaces, volumetric light and a camera move that never breaks momentum.",
    duration: 60,
    imageUrl: image("photo-1614850523459-c2f4c699c52e"),
    videoUrl: PLACEHOLDER_VIDEOS[6],
    isFeatured: false,
    serviceId: "static-motion-graphics",
    serviceTitle: "Motion Graphics",
    source: "static",
  },
  {
    id: "static-bloom-type",
    title: "Bloom — Kinetic Type",
    category: "Motion",
    description:
      "A typographic experiment for a fashion drop: type that blooms, folds and resolves into a single call to action.",
    duration: 24,
    imageUrl: image("photo-1618556450991-2f1af64e8191"),
    videoUrl: PLACEHOLDER_VIDEOS[7],
    isFeatured: false,
    serviceId: "static-motion-graphics",
    serviceTitle: "Motion Graphics",
    source: "static",
  },
]

export const staticTestimonials: Testimonial[] = [
  {
    id: "static-amelia-carter",
    quote:
      "Creonix delivered a brand film that genuinely moved our team. The motion craft is on another level.",
    name: "Amelia Carter",
    role: "Brand Director",
    company: "Lumen Co.",
    avatarUrl: avatar("photo-1494790108377-be9c29b29330"),
    rating: 5,
  },
  {
    id: "static-daniel-kim",
    quote:
      "They took a messy product story and made it feel effortless. Our explainer now closes deals before the demo call.",
    name: "Daniel Kim",
    role: "Head of Product",
    company: "Nimbus AI",
    avatarUrl: avatar("photo-1507003211169-0a1dd7228f2d"),
    rating: 5,
  },
  {
    id: "static-sofia-alvarez",
    quote:
      "Every frame felt intentional. Creonix gave our identity a motion language we can actually keep using.",
    name: "Sofia Alvarez",
    role: "Creative Director",
    company: "Studio Verde",
    avatarUrl: avatar("photo-1438761681033-6461ffad8d80"),
    rating: 5,
  },
  {
    id: "static-marcus-reid",
    quote:
      "Fast, sharp and genuinely creative. The shorts they cut lifted my watch time within the first week.",
    name: "Marcus Reid",
    role: "Creator, 1.2M subscribers",
    company: "YouTube",
    avatarUrl: avatar("photo-1500648767791-00dcc994a43e"),
    rating: 5,
  },
]

export const staticStats: StatItem[] = [
  { id: "projects", label: "Projects Delivered", value: 500, suffix: "+", hint: "Since 2018" },
  { id: "rating", label: "Average Rating", value: 5, suffix: "★", decimals: 1, hint: "Across 180 reviews" },
  { id: "clients", label: "Happy Clients", value: 320, suffix: "+", hint: "Founders & studios" },
  { id: "countries", label: "Countries Served", value: 40, suffix: "+", hint: "Remote-first" },
]

export interface YoutubeReel {
  id: string
  title: string
  duration: string
  views: string
  thumbnail: string
  href: string
}

export const youtubeReels: YoutubeReel[] = [
  {
    id: "aurora",
    title: "Aurora Brand Film",
    duration: "1:24",
    views: "1.2M views",
    thumbnail: image("photo-1618005182384-a83a8bd57fbe"),
    href: "https://www.youtube.com/",
  },
  {
    id: "pixel-pals",
    title: "Pixel Pals Episode 03",
    duration: "2:08",
    views: "640K views",
    thumbnail: image("photo-1618336753974-aae8e04506aa"),
    href: "https://www.youtube.com/",
  },
  {
    id: "process",
    title: "Studio Process Reel",
    duration: "0:58",
    views: "320K views",
    thumbnail: image("photo-1550745165-9bc0b252726f"),
    href: "https://www.youtube.com/",
  },
]

export const processSteps = [
  {
    number: "01",
    title: "Idea Discussion",
    description:
      "A 30-minute call to map the story, the audience and the feeling you want people to leave with.",
    detail: "Brief · Moodboard · Scope",
  },
  {
    number: "02",
    title: "Design & Animation",
    description:
      "Style frames first, then motion. You review at every milestone and we keep the feedback loop tight.",
    detail: "Style frames · Storyboard · Animation",
  },
  {
    number: "03",
    title: "Final Delivery",
    description:
      "Masters, social cuts and source files arrive organised, labelled and ready to publish.",
    detail: "Master · Variants · Source files",
  },
]

export const disciplines = [
  "2D Animation",
  "3D & CGI",
  "Motion Graphics",
  "Brand Identity",
  "Character Design",
  "Short-form Video",
]

export const aboutChecklist = [
  "Creative & Professional",
  "Fast Response",
  "Modern Motion Design",
  "Client-Focused Workflow",
]

export const values = [
  {
    title: "Story before spectacle",
    description:
      "A beautiful frame means nothing if it does not move the story forward. We start with the idea, then animate it.",
  },
  {
    title: "Craft at every scale",
    description:
      "From a 5-second logo sting to a full campaign, the same senior team handles the timing, typography and sound.",
  },
  {
    title: "Calm, clear collaboration",
    description:
      "Weekly updates, shared boards and no surprise invoices. You always know what is happening and what comes next.",
  },
]

export const teamMembers = [
  { name: "Ali Ashraf", role: "Founder & Creative Director", initials: "AA" },
  { name: "Mira Sol", role: "Lead Animator", initials: "MS" },
  { name: "Jon Bell", role: "Motion Designer", initials: "JB" },
  { name: "Rina Park", role: "Brand Strategist", initials: "RP" },
]

export const serviceFaqs = [
  {
    question: "How long does a typical project take?",
    answer:
      "Most logo stings and social edits ship in 5–7 days. A 30–60 second motion piece takes 1–2 weeks, and full brand films or cartoon episodes take 2–4 weeks. You get a fixed timeline before we start.",
  },
  {
    question: "What do you need from me to begin?",
    answer:
      "A short brief, your brand assets and any references you love. If you do not have a brief yet, we run a 30-minute discovery call and turn it into one.",
  },
  {
    question: "How many revisions are included?",
    answer:
      "Each scope includes two to three structured revision rounds at the storyboard and animation stages. Additional rounds are quoted upfront, never billed as a surprise.",
  },
  {
    question: "Do I own the final files?",
    answer:
      "Yes. On final payment you receive full usage rights to the delivered masters, plus organised exports for every platform you need.",
  },
  {
    question: "Can you work with our in-house team?",
    answer:
      "Absolutely. We can plug into your existing pipeline, hand over project files, or build a reusable motion kit your team can extend.",
  },
]

export const categoryOptions = ["All", ...PORTFOLIO_CATEGORIES] as const

export type CategoryOption = (typeof categoryOptions)[number]

export function isPortfolioCategory(value: string): value is PortfolioCategory {
  return (PORTFOLIO_CATEGORIES as readonly string[]).includes(value)
}
