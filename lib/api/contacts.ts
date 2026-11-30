import type {
  ContactMessage,
  ContactMessageStatus,
  CreateContactBody,
} from "@/types"
import { request } from "@/lib/api/client"

export interface ContactQuery {
  status?: ContactMessageStatus[]
  searchTerm?: string
}

function toQueryString(query: ContactQuery) {
  const params = new URLSearchParams()
  if (query.status?.length) params.set("status", query.status.join(","))
  if (query.searchTerm) params.set("searchTerm", query.searchTerm)
  const value = params.toString()
  return value ? `?${value}` : ""
}

export function createContact(body: CreateContactBody) {
  return request<ContactMessage>("/api/v1/contacts", {
    method: "POST",
    body,
    cache: "no-store",
  })
}

export function listContacts(query: ContactQuery = {}) {
  return request<ContactMessage[]>(`/api/v1/contacts${toQueryString(query)}`, {
    cache: "no-store",
  })
}

export function getContact(messageId: string) {
  return request<ContactMessage>(`/api/v1/contacts/${messageId}`, {
    cache: "no-store",
  })
}

export function updateContactStatus(
  messageId: string,
  status: ContactMessageStatus,
) {
  return request<ContactMessage>(`/api/v1/contacts/${messageId}`, {
    method: "PATCH",
    body: { status },
    cache: "no-store",
  })
}
