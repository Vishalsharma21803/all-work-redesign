import { cn } from "cn"
import type { Filters, SetParams } from "@/lib/filters"
import type { WorkData } from "@/lib/load"
import { isLate } from "@/lib/work"

/** Client links filter the list and show who has late work. */
export function ClientNav({
  data,
  filters,
  set,
}: {
  data: WorkData
  filters: Filters
  set: SetParams
}) {
  const late = data.items.filter((item) => isLate(item, data.today))
  const rows = [
    { name: "All clients", client: undefined, count: late.length },
    ...data.clients.map(({ name }) => ({
      name,
      client: name,
      count: late.filter((item) => item.client === name).length,
    })),
  ]
  return (
    <nav aria-label="Clients" className="grid gap-1">
      {rows.map(({ name, client, count }) => {
        const current = filters.client === client && !filters.brand
        return (
          <button
            key={name}
            type="button"
            aria-current={current ? "true" : undefined}
            onClick={() => set({ client, brand: undefined })}
            className={cn(
              "flex h-9 items-center justify-between rounded-md px-2 text-left font-medium transition-colors hover:text-foreground",
              current ? "bg-muted" : "text-muted-foreground"
            )}
          >
            {name}
            {count > 0 && (
              <span className="text-xs text-late-text tabular-nums">
                {count} late
              </span>
            )}
          </button>
        )
      })}
    </nav>
  )
}
