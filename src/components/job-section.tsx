import { useId, useRef, useState } from "react"
import { ChevronDownIcon } from "lucide-react"
import { cn } from "cn"
import type { Group, Person } from "@/lib/work"
import { useWide } from "@/lib/use-wide"
import { JobRow } from "./job-row"
import { JobTable } from "./job-table"
import { Button } from "./ui/button"

/** Above the busiest section on a normal day, so only overload is cut short. */
const LIMIT = 10

export function JobSection({
  group,
  today,
  people,
  openAll,
}: {
  group: Group
  today: string
  people: Map<string, Person>
  /** While filtering, no match should hide inside a closed section. */
  openAll: boolean
}) {
  const wide = useWide()
  const [choice, setChoice] = useState<boolean>()
  const open = choice ?? (openAll || !group.startsClosed)
  const [showAll, setShowAll] = useState(false)
  const listId = useId()
  const sectionRef = useRef<HTMLElement>(null)
  const total = group.items.length
  const visible = showAll ? group.items : group.items.slice(0, LIMIT)
  return (
    <section
      ref={sectionRef}
      className="@container scroll-mt-4 overflow-clip rounded-xl border bg-card"
    >
      <h2 className="sticky top-0 z-10 bg-card">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setChoice(!open)}
          className="flex h-12 w-full items-center gap-2 px-4 text-left -outline-offset-2 transition-colors hover:bg-muted/60"
        >
          <span className="text-base font-semibold">{group.title}</span>
          <span className="text-base text-muted-foreground tabular-nums">
            {group.items.length}
          </span>
          {group.hint && (
            <span className="text-xs text-muted-foreground">{group.hint}</span>
          )}
          <ChevronDownIcon
            aria-hidden
            className={cn(
              "ml-auto size-4 text-muted-foreground transition-transform duration-200 ease-out",
              open && "rotate-180"
            )}
          />
        </button>
      </h2>
      <div id={listId} hidden={!open}>
        {wide ? (
          <JobTable
            label={group.title}
            items={visible}
            today={today}
            people={people}
          />
        ) : (
          <ul>
            {visible.map((item) => (
              <JobRow key={item.id} item={item} today={today} people={people} />
            ))}
          </ul>
        )}
        {total > LIMIT && (
          <div className="border-t p-2">
            <Button
              variant="ghost"
              className="w-full"
              aria-expanded={showAll}
              onClick={() => {
                // Go back to the top first, or the page jumps past the
                // next sections when this one shrinks.
                if (showAll) sectionRef.current?.scrollIntoView()
                setShowAll(!showAll)
              }}
            >
              {showAll ? "Show fewer" : `Show all ${total}`}
            </Button>
          </div>
        )}
      </div>
    </section>
  )
}
