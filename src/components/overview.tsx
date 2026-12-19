import type { ReactNode } from "react"
import { ChevronDownIcon } from "lucide-react"
import { cn } from "cn"
import { matchesFilters, type Filters, type SetParams } from "@/lib/filters"
import { focusContent } from "@/lib/focus"
import type { WorkData } from "@/lib/load"
import { useWide } from "@/lib/use-wide"
import {
  byLoad,
  formatDate,
  isOpen,
  nextDays,
  type Item,
  type Load,
} from "@/lib/work"

const LOADS: { id: Load; label: string; fill: string }[] = [
  { id: "late", label: "Late", fill: "bg-late text-late-foreground" },
  { id: "stuck", label: "Stuck", fill: "bg-foreground text-background" },
  { id: "moving", label: "On track", fill: "bg-track text-foreground" },
]
const DAYS = 14

type Props = { data: WorkData; filters: Filters; set: SetParams }

/** Where the trouble is: which client, which day. Both filter the list. */
export function Overview({ set, ...rest }: Props) {
  const wide = useWide()
  const props = {
    ...rest,
    set: (patch: Parameters<SetParams>[0]) => {
      set(patch)
      // On a phone the list is above the charts, so go to the result.
      if (!wide)
        requestAnimationFrame(() => {
          focusContent()
          document.getElementById("filters")?.scrollIntoView()
        })
    },
  }
  const charts = (
    <>
      <ByClient {...props} />
      <ByDay {...props} />
    </>
  )
  if (wide)
    return <div className="grid gap-4 @4xl:grid-cols-[2fr_3fr]">{charts}</div>

  return (
    <details className="group overflow-clip rounded-xl border bg-card">
      <summary className="flex h-11 items-center px-4 font-medium [&::-webkit-details-marker]:hidden">
        By client and by day
        <ChevronDownIcon
          aria-hidden
          className="ml-auto size-4 text-muted-foreground transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="grid [&>section]:rounded-none [&>section]:border-0 [&>section]:border-t">
        {charts}
      </div>
    </details>
  )
}

function Panel({
  title,
  note,
  loads,
  children,
}: {
  title: string
  note: string
  loads: Load[]
  children: ReactNode
}) {
  return (
    <section className="flex min-w-0 flex-col gap-2 rounded-xl border bg-card px-4 py-2.5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="font-semibold">
          {title}{" "}
          <span className="text-xs font-normal text-muted-foreground">
            {note}
          </span>
        </h2>
        <p className="flex gap-3 text-xs text-muted-foreground">
          {LOADS.filter(({ id }) => loads.includes(id)).map(
            ({ id, label, fill }) => (
              <span key={id} className="inline-flex items-center gap-1.5">
                <i aria-hidden className={cn("size-2 rounded-xs", fill)} />
                {label}
              </span>
            )
          )}
        </p>
      </div>
      {children}
    </section>
  )
}

/** "4 late, 1 stuck, 4 on track" */
const describe = (counts: Record<Load, number>) =>
  LOADS.filter(({ id }) => counts[id] > 0)
    .map(({ id, label }) => `${counts[id]} ${label.toLowerCase()}`)
    .join(", ") || "no open jobs"

function ByClient({ data, filters, set }: Props) {
  // Ignores its own filter, so the other clients stay there to switch to.
  const open = data.items.filter(
    (item) =>
      isOpen(item) &&
      matchesFilters(item, { ...filters, client: undefined, brand: undefined })
  )
  const rows = data.clients.map(({ name }) => {
    const items = open.filter((item) => item.client === name)
    return { name, total: items.length, counts: byLoad(items, data.today) }
  })
  const most = Math.max(1, ...rows.map((row) => row.total))

  return (
    <Panel
      title="By client"
      note="open jobs"
      loads={["late", "stuck", "moving"]}
    >
      <div className="grid flex-1 content-between">
        {rows.map(({ name, total, counts }) => {
          const picked = filters.client === name
          return (
            <button
              key={name}
              type="button"
              aria-pressed={picked}
              onClick={() =>
                set({ client: picked ? undefined : name, brand: undefined })
              }
              className={cn(
                "-mx-2 grid h-11 grid-cols-[124px_minmax(0,1fr)] items-center gap-2 rounded-md px-2 text-left text-xs transition-colors hover:bg-muted aria-pressed:bg-muted lg:h-6",
                filters.client && !picked && "text-muted-foreground"
              )}
            >
              <span className="truncate font-medium">{name}</span>
              <span className="flex items-center gap-2">
                <span
                  className="flex h-4.5 gap-0.5"
                  style={{ width: `${(total / most) * 88}%` }}
                >
                  {LOADS.map(
                    ({ id, label, fill }) =>
                      counts[id] > 0 && (
                        <span
                          key={id}
                          style={{ flexGrow: counts[id] }}
                          className={cn(
                            "relative grid basis-0 place-items-center rounded-xs font-medium tabular-nums",
                            fill
                          )}
                        >
                          {counts[id]}
                          <span className="sr-only">
                            {" "}
                            {label.toLowerCase()}
                          </span>
                        </span>
                      )
                  )}
                </span>
                <span className="text-muted-foreground tabular-nums">
                  {total}
                  <span className="sr-only"> open</span>
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </Panel>
  )
}

function ByDay({ data, filters, set }: Props) {
  const { items, today } = data
  const open = items.filter(
    (item: Item) =>
      isOpen(item) && matchesFilters(item, { ...filters, due: undefined })
  )
  const days = nextDays(today, DAYS).map((day) => {
    const due = open.filter((item) => item.due === day)
    return { day, total: due.length, counts: byLoad(due, today) }
  })
  const most = Math.max(1, ...days.map((d) => d.total))

  return (
    <Panel
      title="Coming up"
      note="open jobs due, next 14 days"
      loads={["stuck", "moving"]}
    >
      <div className="grid flex-1 grid-cols-7 gap-1 max-lg:gap-y-3 lg:grid-cols-14">
        {days.map(({ day, total, counts }) => {
          const picked = filters.due === day
          const [weekday, date] = formatDate(day).split(" ")
          return (
            <button
              key={day}
              type="button"
              aria-pressed={picked}
              disabled={total === 0 && !picked}
              onClick={() =>
                // The day replaces a card, since late work has no future day.
                set({ due: picked ? undefined : day, view: undefined })
              }
              className={cn(
                "flex min-w-0 flex-col items-stretch justify-end rounded-md pt-0.5 text-center text-xs transition-colors enabled:hover:bg-muted disabled:cursor-default aria-pressed:bg-muted aria-pressed:outline-2 aria-pressed:outline-foreground",
                (weekday === "Sat" || weekday === "Sun") && "bg-muted/60"
              )}
            >
              <span className="flex h-17 flex-col items-center justify-end gap-0.5">
                {total > 0 && (
                  <span className="font-medium tabular-nums">
                    {total}
                    <span className="sr-only"> due: {describe(counts)}.</span>
                  </span>
                )}
                {LOADS.toReversed().map(
                  ({ id, fill }) =>
                    counts[id] > 0 && (
                      <span
                        key={id}
                        className={cn("w-full max-w-7 rounded-xs", fill)}
                        style={{ height: (counts[id] / most) * 46 }}
                      />
                    )
                )}
              </span>
              <span
                className={cn(
                  "mt-1 border-t pt-0.5 text-muted-foreground",
                  day === today && "font-semibold text-today-text"
                )}
              >
                <span className="block">
                  {day === today ? "Today" : weekday}
                </span>
                <span className="block tabular-nums">{date}</span>
              </span>
            </button>
          )
        })}
      </div>
    </Panel>
  )
}
