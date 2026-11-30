"use client"

import { cn } from "cn"
import { MenuIcon } from "lucide-react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { getMe } from "@/lib/api/admin"
import { clearTokens, decodeToken, getToken } from "@/lib/auth"

const NAV_ITEMS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/messages", label: "Messages" },
  { href: "/admin/services", label: "Services" },
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/settings", label: "Settings" },
]

function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()

  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(item.href)

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted",
              active
                ? "bg-muted font-medium text-foreground"
                : "text-muted-foreground",
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [ready, setReady] = useState(false)
  const [email, setEmail] = useState("")
  const [sheetOpen, setSheetOpen] = useState(false)

  useEffect(() => {
    let active = true

    const token = getToken()
    const decoded = decodeToken()

    if (!token || !decoded || decoded.exp * 1000 <= Date.now()) {
      clearTokens()
      router.replace("/admin/login")
      return
    }

    getMe()
      .then((me) => {
        if (!active) return

        setEmail(me.email ?? decoded.email)
        setReady(true)
      })
      .catch((error) => {
        if (!active) return

        const statusCode = (error as { statusCode?: number } | null)?.statusCode

        // The deployed backend may not expose /admin/me yet; in that case
        // fall back to the verified, non-expired token payload.
        if (statusCode === 404) {
          setEmail(decoded.email)
          setReady(true)
          return
        }

        clearTokens()
        router.replace("/admin/login")
      })

    return () => {
      active = false
    }
  }, [router])

  function handleLogout() {
    clearTokens()
    router.replace("/admin/login")
  }

  if (!ready) {
    return (
      <div className="flex min-h-svh items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-3">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-svh bg-background">
      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur md:px-6">
        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetTrigger
            render={
              <Button
                variant="outline"
                size="icon-sm"
                className="md:hidden"
              />
            }
          >
            <MenuIcon />
            <span className="sr-only">Open navigation</span>
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle>Creonix Admin</SheetTitle>
            </SheetHeader>
            <div className="px-2">
              <AdminNav onNavigate={() => setSheetOpen(false)} />
            </div>
            <SheetFooter>
              <Button
                variant="outline"
                className="w-full"
                onClick={handleLogout}
              >
                Log out
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>

        <p className="font-heading text-sm font-semibold">Creonix Admin</p>

        <div className="ml-auto min-w-0">
          <span className="block truncate text-sm text-muted-foreground">
            {email}
          </span>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-7xl">
        <aside className="hidden w-56 shrink-0 border-r p-4 md:block">
          <AdminNav />
          <Button
            variant="outline"
            className="mt-6 w-full"
            onClick={handleLogout}
          >
            Log out
          </Button>
        </aside>

        <div className="min-w-0 flex-1 p-4 md:p-6">{children}</div>
      </div>
    </div>
  )
}
