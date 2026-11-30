/**
 * Typed fetch wrapper for the frozen backend.
 *
 * Browser calls go to the same-origin `/backend` rewrite (see next.config.ts) so
 * the backend's single-origin CORS config never comes into play. Server
 * Components call `BACKEND_URL` directly.
 *
 * Success envelope:  { response: { success, statusCode, message, data? } }
 * Error envelope:    { success: false, statusCode, name, message }
 * Unknown route:     { message, path, date }
 */

import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  RouteNotFoundResponse,
} from "@/types"

export const ACCESS_TOKEN_KEY = "accessToken"

const PROXY_BASE = process.env.NEXT_PUBLIC_BACKEND_PROXY ?? "/backend"
const BACKEND_URL = (process.env.BACKEND_URL ?? "http://localhost:5000").replace(
  /\/$/,
  "",
)

export class ApiError extends Error {
  statusCode: number
  name: string
  detail?: unknown

  constructor(
    statusCode: number,
    name: string,
    message: string,
    detail?: unknown,
  ) {
    super(message)
    this.statusCode = statusCode
    this.name = name
    this.detail = detail
  }
}

function isBrowser() {
  return typeof window !== "undefined"
}

function resolveUrl(path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`
  return isBrowser()
    ? `${PROXY_BASE}${normalized}`
    : `${BACKEND_URL}${normalized}`
}

function authHeader(): Record<string, string> {
  if (!isBrowser()) return {}

  try {
    const token = window.localStorage.getItem(ACCESS_TOKEN_KEY)
    return token ? { Authorization: `Bearer ${token}` } : {}
  } catch {
    return {}
  }
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown
  /** Revalidate window in seconds for Server Component GETs. */
  revalidate?: number
}

export async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, revalidate, headers, ...rest } = options
  const isFormData = body instanceof FormData

  const init: RequestInit & { next?: { revalidate?: number | false } } = {
    ...rest,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(isFormData ? {} : body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...authHeader(),
      ...(headers as Record<string, string> | undefined),
    },
    body:
      body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  }

  if (!isBrowser() && rest.method === undefined && revalidate !== undefined) {
    init.next = { revalidate }
  }

  if (!isBrowser() && rest.signal === undefined) {
    init.signal = AbortSignal.timeout(6000)
  }

  let response: Response
  try {
    response = await fetch(resolveUrl(path), init)
  } catch (error) {
    throw new ApiError(
      0,
      "NetworkError",
      "Could not reach the studio API. Please try again.",
      error,
    )
  }

  const payload = (await response.json().catch(() => null)) as
    | ApiSuccessResponse<T>
    | ApiErrorResponse
    | RouteNotFoundResponse
    | null

  if (
    payload &&
    typeof payload === "object" &&
    "response" in payload
  ) {
    const envelope = payload.response
    if (envelope.success) return envelope.data as T
    throw new ApiError(envelope.statusCode, "ApiError", envelope.message)
  }

  if (payload && typeof payload === "object" && "success" in payload) {
    throw new ApiError(payload.statusCode, payload.name, payload.message, payload.error)
  }

  if (payload && typeof payload === "object" && "path" in payload) {
    throw new ApiError(404, "NotFound", payload.message ?? "Route not found")
  }

  if (!response.ok) {
    throw new ApiError(
      response.status,
      "HttpError",
      `Request failed (${response.status})`,
    )
  }

  return undefined as T
}

/** Small convenience surface used by the admin screens. */
export const api = {
  get: <T>(path: string, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "GET", cache: "no-store" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "POST", body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: "PATCH", body }),
}

/** Extracts a human-readable message from an ApiError (or any thrown value). */
export function getApiErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as { message?: unknown }).message
    if (typeof message === "string" && message.trim()) return message
  }
  return "Something went wrong. Please try again."
}
