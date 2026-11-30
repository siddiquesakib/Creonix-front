import { ACCESS_TOKEN_KEY } from "@/lib/api"
import type { AccessTokenPayload } from "@/lib/types"

const REFRESH_TOKEN_KEY = "refreshToken"

function isBrowser() {
  return typeof window !== "undefined"
}

export function getToken(): string | null {
  if (!isBrowser()) return null

  return window.localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getRefreshToken(): string | null {
  if (!isBrowser()) return null

  return window.localStorage.getItem(REFRESH_TOKEN_KEY)
}

export function setTokens(accessToken: string, refreshToken: string) {
  if (!isBrowser()) return

  window.localStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
  window.localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
}

export function clearTokens() {
  if (!isBrowser()) return

  window.localStorage.removeItem(ACCESS_TOKEN_KEY)
  window.localStorage.removeItem(REFRESH_TOKEN_KEY)
}

function base64UrlDecode(input: string) {
  const base64 = input.replace(/-/g, "+").replace(/_/g, "/")
  const padded = base64.padEnd(
    base64.length + ((4 - (base64.length % 4)) % 4),
    "=",
  )

  return atob(padded)
}

export function decodeToken(): AccessTokenPayload | null {
  const token = getToken()
  if (!token) return null

  const parts = token.split(".")
  if (parts.length < 2) return null

  try {
    return JSON.parse(base64UrlDecode(parts[1])) as AccessTokenPayload
  } catch {
    return null
  }
}
