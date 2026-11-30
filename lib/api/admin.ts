import type {
  AdminRecord,
  AdminUser,
  LoginCredentials,
  LoginData,
  ResetPasswordBody,
} from "@/types"
import { request } from "@/lib/api/client"

export function login(credentials: LoginCredentials) {
  return request<LoginData>("/api/v1/admin/login", {
    method: "POST",
    body: credentials,
    cache: "no-store",
  })
}

export function getMe() {
  return request<AdminUser>("/api/v1/admin/me", { cache: "no-store" })
}

export function resetPassword(body: ResetPasswordBody) {
  return request<AdminRecord>("/api/v1/admin/reset-password", {
    method: "POST",
    body,
    cache: "no-store",
  })
}

export function logout() {
  return request<void>("/api/v1/admin/logout", {
    method: "POST",
    cache: "no-store",
  })
}
