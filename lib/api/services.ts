import type {
  CreateServiceBody,
  PricingType,
  Service,
  ServiceWithPricing,
} from "@/types"
import { request } from "@/lib/api/client"

export function listServices() {
  return request<Service[]>("/api/v1/service", { revalidate: 60 })
}

export function getService(serviceId: string, type: PricingType = "BASIC") {
  return request<ServiceWithPricing>(
    `/api/v1/service/${serviceId}?type=${type}`,
    { revalidate: 60 },
  )
}

export function createService(body: CreateServiceBody) {
  return request<ServiceWithPricing>("/api/v1/service", {
    method: "POST",
    body,
    cache: "no-store",
  })
}
