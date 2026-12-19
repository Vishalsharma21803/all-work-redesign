import type { ReactNode } from "react"
import { MessageSquareMoreIcon, OctagonXIcon } from "lucide-react"
import { cn } from "cn"
import type { Filters, SetParams } from "@/lib/filters"
import { useWide } from "@/lib/use-wide"
import {
  countBy,
  isDueToday,
  isLate,
  isStuck,
  type Item,
  type Person,
} from "@/lib/work"

/** One card per question. A card also filters the list to its jobs. */
export function AnswerCards({
  items,
  today,
  people,
  filters,
  set,
}: {
  items: Item[]
  today: string
  people: Map<string, Person>
  filters: Filters
  set: SetParams
}) {
  const wide = useWide()
  const late = items.filter((item) => isLate(item, today))
  const dueToday = items.filter((item) => isDueToday(item, today))
  const stuck = items.filter(isStuck)
  // These sit under Late or Due today in the list, so the card says so.
  const listedAbove = stuck.filter(
    (item) => isLate(item, today) || isDueToday(item, today)
  ).length
  const waiting = stuck.filter((item) => item.status === "client_review").length
  const firstName = (initials: string) =>
    people.get(initials)?.name.split(" ")[0] ?? initials
  const holders = countBy(late.flatMap((item) => item.owners))

  const card = (view: string) => ({
    pressed: filters.view === view,
    onToggle: () =>
      set({
        view: filters.view === view ? undefined : view,
        due: undefined,
      }),
  })

  return (
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-[2fr_1fr_1fr] lg:gap-4">
      <Card
        {...card("late")}
        count={late.length}
        label="late"
        className={cn(
          "col-span-2 lg:col-span-1",
          late.length > 0 &&
            "border-transparent bg-late text-late-foreground hover:bg-late/90"
        )}
      >
        {late.length > 0 ? (
          <>
            <p>{whoMoves(late)}</p>
            <div className="mt-auto -ml-1 flex flex-wrap items-center pt-1 max-lg:justify-between lg:-ml-2 lg:gap-x-1">
              <span className="sr-only">Who has late work:</span>
              {holders.map(([initials, count]) => {
                const picked =
                  filters.person === initials && filters.view === "late"
                return (
                  <button
                    key={initials}
                    type="button"
                    aria-pressed={picked}
                    onClick={() =>
                      set(
                        picked
                          ? { view: undefined, person: undefined }
                          : { view: "late", person: initials, due: undefined }
                      )
                    }
                    className="relative z-10 inline-flex h-11 items-center gap-1 rounded-md px-1 text-xs font-medium transition-colors hover:bg-white/15 focus-visible:outline-white aria-pressed:bg-white/20 lg:h-8 lg:px-2 lg:text-sm"
                  >
                    {firstName(initials)}
                    <span className="font-semibold tabular-nums">{count}</span>
                    <span className="sr-only">late</span>
                  </button>
                )
              })}
              <span className="pl-1 text-xs max-lg:w-full lg:pl-2">
                Shared jobs count for each owner
              </span>
            </div>
          </>
        ) : (
          <p className="text-done-text">Nothing is late</p>
        )}
      </Card>

      <Card
        {...card("today")}
        count={dueToday.length}
        label="due today"
        className={dueToday.length > 0 ? "text-today-text" : undefined}
      >
        <p className="text-foreground max-lg:text-xs">
          {dueToday.length > 0 ? whoMoves(dueToday) : "Nothing due today"}
        </p>
        <p className="text-xs text-muted-foreground">
          {countBy(dueToday.flatMap((item) => item.owners))
            .map(([initials]) => firstName(initials))
            .join(", ")}
        </p>
      </Card>

      <Card {...card("stuck")} count={stuck.length} label="stuck">
        {stuck.length > 0 ? (
          <>
            {waiting > 0 && (
              <p className="flex items-center gap-1.5 text-client-text max-lg:text-xs">
                <MessageSquareMoreIcon
                  className="size-4 shrink-0"
                  aria-hidden
                />
                {waiting} waiting on client
              </p>
            )}
            {stuck.length > waiting && (
              <p className="flex items-center gap-1.5 max-lg:text-xs">
                <OctagonXIcon className="size-4 shrink-0" aria-hidden />
                {stuck.length - waiting} blocked
              </p>
            )}
            {listedAbove > 0 && (
              <p className="text-xs text-muted-foreground">
                {wide
                  ? `${listedAbove} listed under Late or Today`
                  : `${listedAbove} also late or today`}
              </p>
            )}
          </>
        ) : (
          <p>Nothing is stuck</p>
        )}
      </Card>
    </div>
  )
}

/** "6 we can move, 3 waiting on client, 1 blocked" */
function whoMoves(items: Item[]) {
  const waiting = items.filter((i) => i.status === "client_review").length
  const blocked = items.filter((i) => i.status === "blocked").length
  const ours = items.length - waiting - blocked
  return [
    ours && `${ours} we can move`,
    waiting && `${waiting} waiting on client`,
    blocked && `${blocked} blocked`,
  ]
    .filter(Boolean)
    .join(", ")
}

function Card({
  count,
  label,
  pressed,
  onToggle,
  className,
  children,
}: {
  count: number
  label: string
  pressed: boolean
  onToggle: () => void
  className?: string
  children: ReactNode
}) {
  return (
    <section
      className={cn(
        "relative flex flex-col gap-1 rounded-xl border bg-card p-4 transition-colors hover:border-ring",
        pressed && "outline-2 outline-offset-2 outline-foreground",
        className
      )}
    >
      <h2>
        {/* The button covers the card, so all of it can be clicked. */}
        <button
          type="button"
          aria-pressed={pressed}
          onClick={onToggle}
          className="flex items-baseline gap-2 text-left font-semibold outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
        >
          <span className="text-figure tracking-tight tabular-nums">
            {count}
          </span>
          <span className="text-base">{label}</span>
        </button>
      </h2>
      {children}
    </section>
  )
}
