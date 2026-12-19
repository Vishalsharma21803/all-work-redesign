export type Status =
  "todo" | "in_progress" | "client_review" | "blocked" | "done"
export type Priority = "low" | "normal" | "high" | "urgent"

export type Item = {
  id: string
  title: string
  client: string
  brand: string
  type: string
  status: Status
  priority: Priority
  owners: string[]
  /** YYYY-MM-DD */
  due: string
}
export type Person = { initials: string; name: string; role: string }
export type Client = { name: string; brands: string[] }

export type SectionId = "late" | "today" | "stuck" | "soon" | "later" | "done"

export const STATUS_LABEL: Record<Status, string> = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Waiting on client",
  blocked: "Blocked",
  done: "Done",
}

export const PRIORITY_LABEL: Record<Priority, string> = {
  urgent: "Urgent",
  high: "High",
  normal: "Normal",
  low: "Low",
}

const PRIORITY_ORDER = Object.keys(PRIORITY_LABEL) as Priority[]

const DAY = 24 * 60 * 60 * 1000
const toTime = (iso: string) => Date.parse(`${iso}T00:00:00Z`)

/** Whole days from today until the due date. Negative means it has passed. */
export const daysUntil = (due: string, today: string) =>
  Math.round((toTime(due) - toTime(today)) / DAY)

export const isOpen = (item: Item) => item.status !== "done"
export const isLate = (item: Item, today: string) =>
  isOpen(item) && item.due < today
export const isDueToday = (item: Item, today: string) =>
  isOpen(item) && item.due === today
export const isStuck = (item: Item) =>
  item.status === "blocked" || item.status === "client_review"

/** How an open job is doing. Late wins over stuck, as in the sections. */
export type Load = "late" | "stuck" | "moving"
export function byLoad(items: Item[], today: string): Record<Load, number> {
  const counts = { late: 0, stuck: 0, moving: 0 }
  for (const item of items) {
    if (!isOpen(item)) continue
    if (isLate(item, today)) counts.late++
    else if (isStuck(item)) counts.stuck++
    else counts.moving++
  }
  return counts
}

/** Today and the days after it, as YYYY-MM-DD. */
export const nextDays = (today: string, count: number) =>
  Array.from({ length: count }, (_, i) =>
    new Date(toTime(today) + i * DAY).toISOString().slice(0, 10)
  )

/** The one section a job belongs to. The first rule that fits wins. */
export function sectionOf(item: Item, today: string): SectionId {
  if (!isOpen(item)) return "done"
  if (isLate(item, today)) return "late"
  if (isDueToday(item, today)) return "today"
  if (isStuck(item)) return "stuck"
  return daysUntil(item.due, today) <= 3 ? "soon" : "later"
}

/** Earliest due first, then most important, then ID. */
export function byUrgency(a: Item, b: Item) {
  return (
    a.due.localeCompare(b.due) ||
    PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority) ||
    a.id.localeCompare(b.id, "en", { numeric: true })
  )
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
})
export const formatDate = (iso: string) =>
  dateFormat.format(toTime(iso)).replace(",", "")

const longDateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
})
/** "Friday 20 November 2026" */
export const formatLongDate = (iso: string) =>
  longDateFormat.format(toTime(iso)).replace(",", "")

/** "4 days late", "Today", "Sat 21 Nov". */
export function formatDue(item: Item, today: string) {
  if (isDueToday(item, today)) return "Today"
  if (!isLate(item, today)) return formatDate(item.due)
  const days = -daysUntil(item.due, today)
  return `${days} ${days === 1 ? "day" : "days"} late`
}

export type Group = {
  id: string
  title: string
  hint?: string
  items: Item[]
  startsClosed?: boolean
}

const SECTIONS: Omit<Group & { id: SectionId }, "items">[] = [
  { id: "late", title: "Late" },
  { id: "today", title: "Due today" },
  { id: "stuck", title: "Stuck", hint: "not due yet" },
  { id: "soon", title: "Next 3 days" },
  { id: "later", title: "Later", startsClosed: true },
  { id: "done", title: "Done", startsClosed: true },
]

/** Stuck work is split by who has to move next. */
const STUCK_SECTIONS = [
  { id: "client_review", title: STATUS_LABEL.client_review },
  { id: "blocked", title: STATUS_LABEL.blocked },
]

/** Every job once, in the order a person should look at them. */
export function groupWork(
  items: Item[],
  today: string,
  view?: string
): Group[] {
  const sorted = items.toSorted(byUrgency)
  const groups: Group[] =
    view === "stuck"
      ? STUCK_SECTIONS.map((section) => ({
          ...section,
          items: sorted.filter((item) => item.status === section.id),
        }))
      : SECTIONS.map((section) => ({
          ...section,
          items: sorted.filter((item) => sectionOf(item, today) === section.id),
        }))
  return groups.filter((group) => group.items.length > 0)
}

/** Values with how often they occur, most common first. */
export function countBy(values: string[]): [string, number][] {
  const counts = new Map<string, number>()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1])
}

/**
 * Repeats the real jobs to test a very busy day. The first 50 stay as they
 * are; copies get the next free IDs, so every job can still be told apart.
 */
export function multiply(items: Item[], times: number): Item[] {
  const number = (id: string) => Number(id.replace(/\D/g, ""))
  let next = Math.max(...items.map((item) => number(item.id))) + 1
  const copies = Array.from({ length: times - 1 }, () =>
    items.map((item) => ({ ...item, id: `WRD-${next++}` }))
  )
  return [...items, ...copies.flat()]
}
