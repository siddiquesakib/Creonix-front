"use client"

import { useQuery } from "@tanstack/react-query"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { listContacts } from "@/lib/api/contacts"
import { listProjects } from "@/lib/api/projects"
import { listServices } from "@/lib/api/services"

export default function AdminOverviewPage() {
  const contactsQuery = useQuery({
    queryKey: ["admin", "contacts"],
    queryFn: () => listContacts(),
  })

  const servicesQuery = useQuery({
    queryKey: ["admin", "services"],
    queryFn: () => listServices(),
  })

  const projectsQuery = useQuery({
    queryKey: ["admin", "projects"],
    queryFn: () => listProjects(),
  })

  const unreadCount =
    contactsQuery.data?.filter((message) => message.status === "UNREAD")
      .length ?? 0

  const cards = [
    {
      label: "Messages",
      value: contactsQuery.data?.length,
      hint: `${unreadCount} unread`,
      isLoading: contactsQuery.isLoading,
      isError: contactsQuery.isError,
    },
    {
      label: "Services",
      value: servicesQuery.data?.length,
      hint: "Published services",
      isLoading: servicesQuery.isLoading,
      isError: servicesQuery.isError,
    },
    {
      label: "Projects",
      value: projectsQuery.data?.length,
      hint: "Portfolio projects",
      isLoading: projectsQuery.isLoading,
      isError: projectsQuery.isError,
    },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Overview
        </h1>
        <p className="text-muted-foreground">
          A quick snapshot of what is happening on the site.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">
                {card.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {card.isLoading ? (
                <Skeleton className="h-9 w-16" />
              ) : card.isError ? (
                <p className="text-sm text-destructive">Unavailable</p>
              ) : (
                <p className="font-heading text-3xl font-semibold">
                  {card.value ?? 0}
                </p>
              )}
              {!card.isError ? (
                <p className="mt-1 text-sm text-muted-foreground">{card.hint}</p>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
