import type {
  ApiErrorResponse,
  ApiSuccessResponse,
  RouteNotFoundResponse,
} from "@/lib/types"

function resolveApiBaseUrl() {
  // Server-side calls hit the backend directly.
  if (process.env.BACKEND_URL) {
    return `${process.env.BACKEND_URL.replace(/\/$/, "")}/api/v1`
  }

  // Fall back to a public absolute URL only if one is configured.
  const publicBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL
  if (publicBaseUrl?.startsWith("http")) {
    return publicBaseUrl
  }

  return "http://localhost:5000/api/v1"
}

const API_BASE_URL = resolveApiBaseUrl()

export async function apiGet<T>(path: string, revalidate = 60): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: "application/json",
    },
    next: { revalidate },
  })

  const body = (await response.json().catch(() => null)) as
    | ApiSuccessResponse<T>
    | ApiErrorResponse
    | RouteNotFoundResponse
    | null

  if (!response.ok) {
    const message =
      (body as ApiErrorResponse | null)?.message ??
      (body as RouteNotFoundResponse | null)?.message ??
      `Request failed (${response.status})`

    throw new Error(message)
  }

  if (body && typeof body === "object" && "response" in body) {
    const envelope = (body as ApiSuccessResponse<T>).response

    if (!envelope.success) {
      throw new Error(envelope.message)
    }

    return envelope.data as T
  }

  return body as T
}
