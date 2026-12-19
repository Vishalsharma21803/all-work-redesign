import type { ReactNode } from "react"
import { Tooltip } from "@base-ui/react/tooltip"
import {
  CalendarClockIcon,
  ClockAlertIcon,
  HandIcon,
  LayoutListIcon,
} from "lucide-react"
import { cn } from "cn"
import {
  matchesFilters,
  NO_FILTERS,
  type Filters,
  type SetParams,
} from "@/lib/filters"
import type { WorkData } from "@/lib/load"
import { isDueToday, isLate, isStuck } from "@/lib/work"

/**
 * Shortcuts to the three questions and to each client. Folded, it keeps the
 * icons and shows the names as tooltips.
 */
export function SideNav({
  data,
  filters,
  set,
  folded = false,
  onPick,
}: {
  data: WorkData
  filters: Filters
  set: SetParams
  folded?: boolean
  onPick?: () => void
}) {
  const { items, today, clients } = data
  const matching = items.filter((item) => matchesFilters(item, filters))
  const views = [
    {
      view: "late",
      name: "Late",
      icon: <ClockAlertIcon />,
      count: matching.filter((item) => isLate(item, today)).length,
    },
    {
      view: "today",
      name: "Due today",
      icon: <CalendarClockIcon />,
      count: matching.filter((item) => isDueToday(item, today)).length,
    },
    {
      view: "stuck",
      name: "Stuck",
      icon: <HandIcon />,
      count: matching.filter(isStuck).length,
    },
  ]
  const go = (patch: Parameters<SetParams>[0]) => {
    set(patch)
    onPick?.()
  }

  return (
    <Tooltip.Provider delay={200}>
      <nav aria-label="Work" className="grid gap-6">
        <NavGroup title="Work" folded={folded}>
          <NavItem
            name="All work"
            icon={<LayoutListIcon />}
            count={items.length}
            current={Object.keys(filters).length === 0}
            folded={folded}
            onClick={() => go(NO_FILTERS)}
          />
          {views.map(({ view, ...row }) => (
            <NavItem
              key={view}
              {...row}
              current={filters.view === view}
              folded={folded}
              onClick={() => go({ view })}
            />
          ))}
        </NavGroup>
        <NavGroup title="Clients" folded={folded}>
          {clients.map(({ name }) => {
            const current = filters.client === name && !filters.brand
            return (
              <NavItem
                key={name}
                name={name}
                icon={
                  <span className="grid size-6 place-items-center rounded-sm border bg-background text-xs font-semibold">
                    {name[0]}
                  </span>
                }
                count={
                  items.filter(
                    (item) => item.client === name && isLate(item, today)
                  ).length
                }
                late
                current={current}
                folded={folded}
                onClick={() =>
                  go({ client: current ? undefined : name, brand: undefined })
                }
              />
            )
          })}
        </NavGroup>
      </nav>
    </Tooltip.Provider>
  )
}

function NavGroup({
  title,
  folded,
  children,
}: {
  title: string
  folded: boolean
  children: ReactNode
}) {
  return (
    <section className="grid gap-1">
      <h2
        className={cn(
          "px-3 pb-1 text-xs font-medium text-muted-foreground",
          folded && "sr-only"
        )}
      >
        {title}
      </h2>
      {children}
    </section>
  )
}

function NavItem({
  name,
  icon,
  count,
  late = false,
  current,
  folded,
  onClick,
}: {
  name: string
  icon: ReactNode
  count: number
  /** The count is late work, so it is coloured and hidden at zero. */
  late?: boolean
  current: boolean
  folded: boolean
  onClick: () => void
}) {
  const countLabel = late ? `${count} late` : String(count)
  const showCount = !late || count > 0
  return (
    <Tooltip.Root disabled={!folded}>
      <Tooltip.Trigger
        type="button"
        aria-current={current ? "true" : undefined}
        onClick={onClick}
        className={cn(
          "relative flex h-11 items-center gap-3 rounded-lg px-3 text-left font-medium transition-colors lg:h-9",
          folded && "w-10 justify-center px-0",
          current
            ? "bg-foreground text-background"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )}
      >
        <span
          aria-hidden
          className={cn(
            "relative grid size-6 shrink-0 place-items-center [&>svg]:size-4.5",
            current && "[&>span]:text-foreground"
          )}
        >
          {icon}
          {folded && late && count > 0 && (
            <i className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-late ring-2 ring-card" />
          )}
        </span>
        <span className={cn("min-w-0 flex-1 truncate", folded && "sr-only")}>
          {name}
        </span>
        {showCount && (
          <span
            className={cn(
              "text-xs tabular-nums",
              late && !current && "text-late-text",
              folded && "sr-only"
            )}
          >
            {countLabel}
            {!late && <span className="sr-only"> jobs</span>}
          </span>
        )}
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner side="right" sideOffset={12} className="z-50">
          <Tooltip.Popup className="rounded-md bg-foreground px-2 py-1 text-xs font-medium text-background">
            {name}
            {showCount && ` · ${countLabel}`}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  )
}
