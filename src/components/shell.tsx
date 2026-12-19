import { useState, type ReactNode } from "react"
import { Dialog } from "@base-ui/react/dialog"
import {
  ListChecksIcon,
  MenuIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  XIcon,
} from "lucide-react"
import { cn } from "cn"
import { useSidebar } from "@/lib/use-sidebar"
import { useWide } from "@/lib/use-wide"
import { ThemeMenu } from "./theme-menu"
import { Button } from "./ui/button"

type NavOptions = { folded?: boolean; onPick?: () => void }

/**
 * Header, sidebar, content and footer. The content always uses the full width.
 * The sidebar folds to icons on a laptop and slides in as a menu on a phone.
 */
export function Shell({
  title,
  subtitle,
  date,
  nav,
  search,
  actions,
  footer,
  children,
}: {
  title: string
  subtitle?: string
  date?: string
  nav?: (options: NavOptions) => ReactNode
  search?: ReactNode
  actions?: ReactNode
  footer?: ReactNode
  children: ReactNode
}) {
  const wide = useWide()
  const [open, toggle] = useSidebar()
  return (
    <div className="flex min-h-svh">
      <a
        href="#content"
        className="sr-only z-50 rounded-lg bg-foreground text-background focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:p-3"
      >
        Skip to the work
      </a>
      {wide && (
        <aside
          id="sidebar"
          className={cn(
            "sticky top-0 flex h-svh shrink-0 flex-col overflow-x-clip overflow-y-auto border-r bg-sidebar transition-[width] duration-200 ease-out",
            open ? "w-68" : "w-16"
          )}
        >
          <Brand folded={!open} />
          <div className="p-3">
            {nav ? nav({ folded: !open }) : <NavLoading />}
          </div>
        </aside>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background px-2 lg:gap-3 lg:px-4">
          {wide ? (
            <Button
              variant="ghost"
              size="icon"
              aria-label="Sidebar"
              aria-expanded={open}
              aria-controls="sidebar"
              title={open ? "Collapse sidebar" : "Expand sidebar"}
              onClick={toggle}
            >
              {open ? (
                <PanelLeftCloseIcon aria-hidden />
              ) : (
                <PanelLeftOpenIcon aria-hidden />
              )}
            </Button>
          ) : (
            <>
              <NavDrawer>{nav}</NavDrawer>
              <Brand />
            </>
          )}
          {wide && search}
          <div className="ml-auto flex items-center gap-3">
            {date && (
              <p className="text-muted-foreground">
                <span className="max-lg:sr-only">Today is </span>
                <span className="font-medium text-foreground">{date}</span>
              </p>
            )}
            <ThemeMenu />
          </div>
        </header>

        <main
          id="content"
          tabIndex={-1}
          className="@container flex min-w-0 flex-1 flex-col gap-4 p-4 outline-none lg:px-6 lg:py-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-baseline gap-x-3">
              <h1 className="text-title font-semibold tracking-tight">
                {title}
              </h1>
              <p className="text-muted-foreground" aria-live="polite">
                {subtitle}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">{actions}</div>
          </div>
          {children}
        </main>

        <footer className="flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t bg-background px-4 py-3 text-xs text-muted-foreground lg:sticky lg:bottom-0 lg:z-20 lg:px-6 lg:py-1">
          {footer}
        </footer>
      </div>
    </div>
  )
}

const NavLoading = () => (
  <div aria-hidden className="grid gap-2">
    {Array.from({ length: 9 }, (_, i) => (
      <div key={i} className="h-8 animate-pulse rounded-lg bg-background" />
    ))}
  </div>
)

function Brand({ folded = false }: { folded?: boolean }) {
  return (
    <p
      className={cn(
        "flex h-14 shrink-0 items-center gap-3 text-base font-semibold lg:border-b lg:px-4",
        folded && "justify-center lg:px-0"
      )}
    >
      <span
        aria-hidden
        className="grid size-8 shrink-0 place-items-center rounded-md bg-foreground text-background"
      >
        <ListChecksIcon className="size-4.5" />
      </span>
      <span className={cn(folded && "sr-only")}>Workspace</span>
    </p>
  )
}

function NavDrawer({
  children,
}: {
  children?: (options: NavOptions) => ReactNode
}) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        render={<Button variant="ghost" size="icon" aria-label="Menu" />}
      >
        <MenuIcon aria-hidden />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-y-0 left-0 z-40 flex w-72 max-w-[85vw] flex-col overflow-y-auto border-r bg-sidebar transition-transform duration-200 ease-out data-ending-style:-translate-x-full data-starting-style:-translate-x-full">
          <div className="flex h-14 shrink-0 items-center justify-between border-b pr-2 pl-4">
            <Dialog.Title className="text-base font-semibold">
              Workspace
            </Dialog.Title>
            <Dialog.Close
              render={
                <Button variant="ghost" size="icon" aria-label="Close menu" />
              }
            >
              <XIcon aria-hidden />
            </Dialog.Close>
          </div>
          <div className="p-3">
            {children?.({ onPick: () => setOpen(false) })}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
