"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { format } from "date-fns"
import { useState } from "react"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useDebounce } from "@/hooks/use-debounce"
import { getContact, listContacts, updateContactStatus } from "@/lib/api/contacts"
import { getApiErrorMessage } from "@/lib/api/client"
import type { ContactMessageStatus } from "@/lib/types"

const STATUS_FILTERS = ["UNREAD", "READ", "ARCHIVED"] as const
type StatusFilter = (typeof STATUS_FILTERS)[number] | "ALL"

const STATUS_VARIANTS: Record<
  ContactMessageStatus,
  "default" | "secondary" | "outline" | "destructive"
> = {
  UNREAD: "default",
  READ: "secondary",
  ARCHIVED: "outline",
  REPLIED: "secondary",
}

function formatDate(value: string) {
  try {
    return format(new Date(value), "MMM d, yyyy · HH:mm")
  } catch {
    return value
  }
}

export default function AdminMessagesPage() {
  const queryClient = useQueryClient()
  const [status, setStatus] = useState<StatusFilter>("ALL")
  const [search, setSearch] = useState("")
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const debouncedSearch = useDebounce(search, 400)

  const messagesQuery = useQuery({
    queryKey: ["admin", "contacts", status, debouncedSearch.trim()],
    queryFn: () =>
      listContacts({
        status: status === "ALL" ? undefined : [status],
        searchTerm: debouncedSearch.trim() || undefined,
      }),
  })

  const detailQuery = useQuery({
    queryKey: ["admin", "contacts", "detail", selectedId],
    queryFn: () => getContact(selectedId as string),
    enabled: Boolean(selectedId),
  })

  const updateStatus = useMutation({
    mutationFn: async ({
      id,
      nextStatus,
    }: {
      id: string
      nextStatus: "READ" | "ARCHIVED"
    }) => updateContactStatus(id, nextStatus),
    onSuccess: () => {
      toast.success("Message updated.")
      queryClient.invalidateQueries({ queryKey: ["admin", "contacts"] })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error))
    },
  })

  const messages = messagesQuery.data ?? []
  const detail = detailQuery.data

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Messages
          </h1>
          <p className="text-muted-foreground">
            Contact form submissions from the website.
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          {messages.length} {messages.length === 1 ? "message" : "messages"}
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            size="sm"
            variant={status === "ALL" ? "default" : "outline"}
            onClick={() => setStatus("ALL")}
          >
            All
          </Button>
          {STATUS_FILTERS.map((option) => (
            <Button
              key={option}
              type="button"
              size="sm"
              variant={status === option ? "default" : "outline"}
              onClick={() => setStatus(option)}
            >
              {option}
            </Button>
          ))}
        </div>
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search messages…"
          className="sm:max-w-xs"
        />
      </div>

      {messagesQuery.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : messagesQuery.isError ? (
        <p className="text-sm text-destructive">
          Could not load messages. {getApiErrorMessage(messagesQuery.error)}
        </p>
      ) : messages.length === 0 ? (
        <p className="text-muted-foreground">No messages found.</p>
      ) : (
        <div className="rounded-xl ring-1 ring-foreground/10">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Received</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {messages.map((message) => (
                <TableRow
                  key={message.id}
                  className="cursor-pointer"
                  onClick={() => setSelectedId(message.id)}
                >
                  <TableCell className="font-medium">{message.name}</TableCell>
                  <TableCell>{message.email}</TableCell>
                  <TableCell className="max-w-56 truncate">
                    {message.subject || "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={STATUS_VARIANTS[message.status]}>
                      {message.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(message.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog
        open={Boolean(selectedId)}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null)
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {detailQuery.isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-6 w-2/3" />
              <Skeleton className="h-4 w-1/3" />
              <Skeleton className="h-24 w-full" />
            </div>
          ) : detailQuery.isError ? (
            <p className="text-sm text-destructive">
              {getApiErrorMessage(detailQuery.error)}
            </p>
          ) : detail ? (
            <>
              <DialogHeader>
                <DialogTitle>{detail.subject || "Contact message"}</DialogTitle>
                <DialogDescription>
                  {detail.name} · {detail.email} · {formatDate(detail.createdAt)}
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={STATUS_VARIANTS[detail.status]}>
                  {detail.status}
                </Badge>
                {detail.status === "REPLIED" ? (
                  <span className="text-xs text-muted-foreground">
                    Replied messages are read-only.
                  </span>
                ) : null}
              </div>

              <Separator />

              <p className="whitespace-pre-line text-sm">{detail.message}</p>

              <div className="flex flex-wrap gap-2 pt-2">
                <a
                  href={`mailto:${detail.email}?subject=${encodeURIComponent(
                    `Re: ${detail.subject || "your message"}`,
                  )}`}
                  className={buttonVariants({ size: "sm" })}
                >
                  Reply
                </a>

                {detail.status !== "REPLIED" ? (
                  <>
                    {detail.status !== "READ" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={updateStatus.isPending}
                        onClick={() =>
                          updateStatus.mutate({
                            id: detail.id,
                            nextStatus: "READ",
                          })
                        }
                      >
                        Mark as read
                      </Button>
                    ) : null}
                    {detail.status !== "ARCHIVED" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={updateStatus.isPending}
                        onClick={() =>
                          updateStatus.mutate({
                            id: detail.id,
                            nextStatus: "ARCHIVED",
                          })
                        }
                      >
                        Archive
                      </Button>
                    ) : null}
                  </>
                ) : null}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
