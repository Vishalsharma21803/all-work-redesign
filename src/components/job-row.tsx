import { useId, useState } from "react"
import { ChevronDownIcon } from "lucide-react"
import { cn } from "cn"
import { formatDate, PRIORITY_LABEL, type Item, type Person } from "@/lib/work"
import { DueTag } from "./due-tag"
import { PriorityMark } from "./priority-mark"
import { StatusTag } from "./status-tag"

/** Phone view of one job: what is needed to act. Opening it shows every field. */
export function JobRow({
  item,
  today,
  people,
}: {
  item: Item
  today: string
  people: Map<string, Person>
}) {
  const [open, setOpen] = useState(false)
  const detailsId = useId()
  const owners = item.owners.map(
    (initials) => people.get(initials) ?? { initials, name: initials, role: "" }
  )

  return (
    <li data-job className="border-t">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={() => setOpen(!open)}
        className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 text-left -outline-offset-2 transition-colors hover:bg-muted/60"
      >
        <DueTag item={item} today={today} />

        <span className="col-span-2 min-w-0">
          <span className="flex flex-wrap items-center gap-x-2 font-medium">
            {item.title}
            {(item.priority === "urgent" || item.priority === "high") && (
              <PriorityMark priority={item.priority} />
            )}
          </span>
          <span className="block text-xs text-muted-foreground">
            {item.id} · {item.client}
          </span>
        </span>

        <span className="col-start-2 row-start-1 justify-self-end">
          <StatusTag status={item.status} />
        </span>

        <span className="text-xs">
          <span className="sr-only">Owned by </span>
          {owners.map((o) => o.name).join(", ")}
        </span>

        <ChevronDownIcon
          aria-hidden
          className={cn(
            "size-4 justify-self-end text-muted-foreground transition-transform duration-200 ease-out",
            open && "rotate-180"
          )}
        />
      </button>

      <div
        id={detailsId}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows] duration-200 ease-out",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        )}
      >
        <dl className="grid grid-cols-2 gap-x-4 overflow-hidden px-4 [&>div]:py-3">
          <Field name="Owners" className="col-span-2">
            {owners.map((o) => (
              <span key={o.initials} className="block">
                {o.name}
                {o.role && (
                  <span className="text-muted-foreground"> · {o.role}</span>
                )}
              </span>
            ))}
          </Field>
          <Field name="Due">{formatDate(item.due)}</Field>
          <Field name="Priority">{PRIORITY_LABEL[item.priority]}</Field>
          <Field name="Type">{item.type}</Field>
          <Field name="Brand">{item.brand}</Field>
        </dl>
      </div>
    </li>
  )
}

function Field({
  name,
  className,
  children,
}: {
  name: string
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={className}>
      <dt className="text-xs text-muted-foreground">{name}</dt>
      <dd>{children}</dd>
    </div>
  )
}
