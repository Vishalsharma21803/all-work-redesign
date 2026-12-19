import { useCallback, useSyncExternalStore } from "react"
import type { WorkData } from "./load.ts"
import {
  isDueToday,
  isLate,
  isOpen,
  isStuck,
  PRIORITY_LABEL,
  STATUS_LABEL,
  type Item,
} from "./work.ts"

export const VIEW_LABEL = { late: "Late", today: "Due today", stuck: "Stuck" }

/** Each filter is one URL parameter, so any view can be shared or bookmarked. */
export const FILTER_KEYS = [
  "q",
  "client",
  "brand",
  "person",
  "status",
  "type",
  "priority",
  "due",
  "view",
] as const
export type FilterKey = (typeof FILTER_KEYS)[number]
export type Filters = Partial<Record<FilterKey, string>>

/** Reads the URL. Values the data does not know, like an old link, are ignored. */
export function parseFilters(
  search: string,
  { items, people, clients }: Omit<WorkData, "today">
): Filters {
  const known: Partial<Record<FilterKey, string[]>> = {
    client: clients.map((client) => client.name),
    brand: clients.flatMap((client) => client.brands),
    person: people.map((person) => person.initials),
    status: Object.keys(STATUS_LABEL),
    type: items.map((item) => item.type),
    due: items.map((item) => item.due),
    priority: Object.keys(PRIORITY_LABEL),
    view: Object.keys(VIEW_LABEL),
  }
  const params = new URLSearchParams(search)
  const filters: Filters = {}
  for (const key of FILTER_KEYS) {
    const value = params.get(key)
    // Kept untrimmed, so a space can be typed in the search box.
    if (value?.trim() && (known[key]?.includes(value) ?? true))
      filters[key] = value
  }
  return filters
}

/** Everything except the view, which the three answer cards set. */
export function matchesFilters(item: Item, filters: Filters) {
  const words = filters.q?.toLowerCase().split(/\s+/) ?? []
  const text = `${item.id} ${item.title} ${item.brand} ${item.client} ${item.type}`
  return (
    words.every((word) => text.toLowerCase().includes(word)) &&
    (!filters.client || item.client === filters.client) &&
    (!filters.brand || item.brand === filters.brand) &&
    (!filters.person || item.owners.includes(filters.person)) &&
    (!filters.status || item.status === filters.status) &&
    (!filters.type || item.type === filters.type) &&
    (!filters.priority || item.priority === filters.priority) &&
    // A day shows the work still to do, the same count as its bar.
    (!filters.due || (item.due === filters.due && isOpen(item)))
  )
}

export function matchesView(item: Item, today: string, view?: string) {
  if (view === "late") return isLate(item, today)
  if (view === "today") return isDueToday(item, today)
  if (view === "stuck") return isStuck(item)
  return true
}

const CHANGED = "all-work:url"
function subscribe(onChange: () => void) {
  window.addEventListener("popstate", onChange)
  window.addEventListener(CHANGED, onChange)
  return () => {
    window.removeEventListener("popstate", onChange)
    window.removeEventListener(CHANGED, onChange)
  }
}

export type SetParams = (
  patch: Record<string, string | undefined>,
  /** Typing replaces the entry, so Back does not step through every letter. */
  replace?: boolean
) => void

export function useUrl() {
  const search = useSyncExternalStore(subscribe, () => location.search)
  const set = useCallback<SetParams>((patch, replace = false) => {
    const params = new URLSearchParams(location.search)
    for (const [key, value] of Object.entries(patch)) {
      if (value) params.set(key, value)
      else params.delete(key)
    }
    const query = params.toString()
    const url = query ? `?${query}` : location.pathname
    if (replace) history.replaceState(null, "", url)
    else history.pushState(null, "", url)
    window.dispatchEvent(new Event(CHANGED))
  }, [])
  return { search, set }
}

export const NO_FILTERS = Object.fromEntries(
  FILTER_KEYS.map((key) => [key, undefined])
) as Record<FilterKey, undefined>
