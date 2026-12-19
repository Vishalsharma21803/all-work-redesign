import { useId, useState } from "react"
import { ChevronDownIcon, ChevronsUpIcon, ChevronUpIcon } from "lucide-react"
import { cn } from "cn"
import {
  formatDate,
  formatDue,
  isDueToday,
  isLate,
  PRIORITY_LABEL,
  type Item,
  type Person,
} from "@/lib/work"
import { StatusTag } from "./status-tag"

/** One job. The row shows what is needed to act; opening it shows every field. */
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
  const late = isLate(item, today)
  const owners = item.owners.map(
    (initials) => people.get(initials) ?? { initials, name: initials, role: "" }
  )

  return (
    <li className="border-t">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={() => setOpen(!open)}
        className={cn(
          "grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-4 py-3 text-left -outline-offset-2 transition-colors hover:bg-muted/60 lg:min-h-14 lg:grid-cols-[88px_minmax(0,1fr)_136px_136px_16px] lg:py-2 xl:grid-cols-[104px_minmax(0,1fr)_152px_192px_16px]",
          late && "bg-late-soft hover:bg-late-soft/60"
        )}
      >
        <span
          className={cn(
            "inline-flex h-6 w-fit items-center rounded-md text-xs font-medium whitespace-nowrap tabular-nums",
            late && "bg-late px-2 font-semibold text-late-foreground",
            isDueToday(item, today) &&
              "bg-today-soft px-2 font-semibold text-today-text",
            item.status === "done" && "text-muted-foreground"
          )}
        >
          {formatDue(item, today)}
        </span>

        <span className="col-span-2 min-w-0 lg:col-span-1">
          <span className="flex flex-wrap items-center gap-x-2 font-medium">
            {item.title}
            <PriorityMark item={item} />
          </span>
          <span className="block text-xs text-muted-foreground">
            {item.id} · {item.client}
          </span>
        </span>

        <span className="max-lg:col-start-2 max-lg:row-start-1 max-lg:justify-self-end">
          <StatusTag status={item.status} />
        </span>

        <span className="text-xs lg:text-sm">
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
        <dl className="grid grid-cols-2 gap-x-4 overflow-hidden px-4 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr] lg:pl-30 xl:pl-34 [&>div]:py-3">
          <Field name="Owners" className="col-span-2 lg:col-span-1">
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

/** Normal and low are the quiet default, so only high and urgent are marked. */
function PriorityMark({ item }: { item: Item }) {
  if (item.priority !== "urgent" && item.priority !== "high") return null
  const Icon = item.priority === "urgent" ? ChevronsUpIcon : ChevronUpIcon
  return (
    <span className="inline-flex items-center gap-0.5 text-xs font-semibold">
      <Icon className="size-4" aria-hidden />
      {PRIORITY_LABEL[item.priority]}
      <span className="sr-only"> priority</span>
    </span>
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
