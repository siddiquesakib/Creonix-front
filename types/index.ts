/**
 * Types mirroring the frozen backend (see API_CONTRACT.md).
 * Field names are the backend's real names — do not rename.
 */

// ── Enums ────────────────────────────────────────────────
export type AdminRole = "ADMIN"

export type PricingType = "BASIC" | "STANDARD" | "PREMIUM"
export const PRICING_TYPES: PricingType[] = ["BASIC", "STANDARD", "PREMIUM"]

export type ContactMessageStatus = "UNREAD" | "READ" | "ARCHIVED" | "REPLIED"

/** Statuses the admin UI may submit (REPLIED is a terminal state). */
export const EDITABLE_CONTACT_STATUSES = ["UNREAD", "READ", "ARCHIVED"] as const

// ── Admin ────────────────────────────────────────────────
export interface AdminUser {
  userId: number
  email: string
  role: AdminRole
}

export interface AdminRecord {
  id: number
  email: string
  role: AdminRole
  createdAt: string
  updatedAt: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface ResetPasswordBody {
  currentPassword: string
  newPassword: string
}

export interface LoginData {
  accessToken: string
  refreshToken: string
}

/** Decoded access-token payload. */
export interface AccessTokenPayload {
  userId: number
  email: string
  role: AdminRole
  iat: number
  exp: number
}

// ── Service ──────────────────────────────────────────────
export interface Service {
  id: string
  title: string
  subTitle: string
  description: string
  whatsIncluded: string[]
  projectExamples: string[]
  createdAt: string
  updatedAt: string
}

export interface Pricing {
  id: string
  serviceId: string
  type: PricingType
  /** Prisma Decimal(10,2) serialized as a string, e.g. "1250". */
  prices: string
  description: string
  deliveryTime: number
  /** -1 means unlimited. */
  revision: number
  createdAt: string
  updatedAt: string
}

export interface ServiceWithPricing extends Service {
  pricing: Pricing[]
}

export interface CreateServicePricing {
  type: PricingType
  prices: number
  description: string
  deliveryTime: number
  revision: number
}

export interface CreateServiceBody {
  title: string
  subTitle: string
  description: string
  whatsIncluded: string[]
  projectExamples: string[]
  pricing: CreateServicePricing[]
}

// ── Project ──────────────────────────────────────────────
export interface ProjectServiceRef {
  id: string
  title: string
}

export interface ProjectServiceDetailRef extends ProjectServiceRef {
  subTitle: string
}

export interface Project {
  id: string
  title: string
  category: string
  description: string
  duration: number
  /** Cloudinary secure_url — the real image URL. */
  imageUrl: string
  /** Cloudinary public_id — NOT a URL. */
  imagePublicUrl: string
  isFeatured: boolean
  serviceId: string
  createdAt: string
  updatedAt: string
  service?: ProjectServiceRef | ProjectServiceDetailRef
}

export interface CreateProjectBody {
  title: string
  category: string
  description: string
  duration: number
  isFeatured: boolean
  serviceId: string
}

// ── Contact ──────────────────────────────────────────────
export interface ContactMessage {
  id: string
  name: string
  email: string
  subject: string | null
  message: string
  status: ContactMessageStatus
  createdAt: string
  updatedAt: string
}

export interface CreateContactBody {
  name: string
  email: string
  subject?: string
  message: string
}

export interface UpdateContactStatusBody {
  status: ContactMessageStatus
}

// ── Transport envelope ──────────────────────────────────
export interface ApiSuccessResponse<T> {
  response: {
    success: true
    statusCode: number
    message: string
    data?: T
  }
}

export interface ApiErrorResponse {
  success: false
  statusCode: number
  name: string
  message: string
  error?: unknown
  stack?: string
}

export interface RouteNotFoundResponse {
  message: string
  path: string
  date: string
}
