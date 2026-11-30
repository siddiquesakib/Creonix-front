import type { CreateProjectBody, Project } from "@/types"
import { request } from "@/lib/api/client"

export interface ProjectQuery {
  category?: string
  isFeatured?: boolean
  serviceId?: string
  searchTerm?: string
}

function toQueryString(query: ProjectQuery) {
  const params = new URLSearchParams()
  if (query.category) params.set("category", query.category)
  if (query.isFeatured !== undefined) params.set("isFeatured", String(query.isFeatured))
  if (query.serviceId) params.set("serviceId", query.serviceId)
  if (query.searchTerm) params.set("searchTerm", query.searchTerm)
  const value = params.toString()
  return value ? `?${value}` : ""
}

export function listProjects(query: ProjectQuery = {}) {
  return request<Project[]>(`/api/v1/projects${toQueryString(query)}`, {
    revalidate: 60,
  })
}

export function getProject(projectId: string) {
  return request<Project>(`/api/v1/projects/${projectId}`, { revalidate: 60 })
}

export function createProject(
  image: File,
  data: CreateProjectBody,
): Promise<Project> {
  const formData = new FormData()
  formData.append("image", image)
  formData.append("data", JSON.stringify(data))

  return request<Project>("/api/v1/projects", {
    method: "POST",
    body: formData,
    cache: "no-store",
  })
}
