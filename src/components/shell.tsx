import type { ReactNode } from "react"
import { useWide } from "@/lib/use-wide"
import { ThemeSwitch } from "./theme-switch"

/** Sidebar on a laptop, a single column with the same controls on a phone. */
export function Shell({
  subtitle,
  sidebar,
  controls,
  children,
}: {
  subtitle?: string
  sidebar?: ReactNode
  controls?: ReactNode
  children: ReactNode
}) {
  const wide = useWide()
  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <a
        href="#content"
        className="sr-only z-50 rounded-lg bg-foreground text-background focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:p-3"
      >
        Skip to the work
      </a>
      {wide && (
        <aside className="sticky top-0 flex h-svh flex-col gap-6 overflow-y-auto border-r p-4">
          <p className="px-2 pt-2 text-base font-semibold">Workspace</p>
          {sidebar}
          <div className="mt-auto">
            <ThemeSwitch />
          </div>
        </aside>
      )}
      <div className="mx-auto flex w-full max-w-7xl min-w-0 flex-col gap-4 p-4 lg:p-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h1 className="text-base font-semibold">All work</h1>
            <p className="text-muted-foreground" aria-live="polite">
              {subtitle}
            </p>
          </div>
          {controls}
        </header>
        <main
          id="content"
          tabIndex={-1}
          className="min-w-0 flex-1 outline-none"
        >
          {children}
        </main>
        {!wide && (
          <footer className="pt-4">
            <ThemeSwitch />
          </footer>
        )}
      </div>
    </div>
  )
}
