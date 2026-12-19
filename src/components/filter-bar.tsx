import { useRef } from "react"
import { Dialog } from "@base-ui/react/dialog"
import { SearchIcon, SlidersHorizontalIcon, XIcon } from "lucide-react"
import {
  NO_FILTERS,
  VIEW_LABEL,
  type FilterKey,
  type Filters,
  type SetParams,
} from "@/lib/filters"
import type { WorkData } from "@/lib/load"
import { focusContent } from "@/lib/focus"
import { useWide } from "@/lib/use-wide"
import {
  PRIORITY_LABEL,
  STATUS_LABEL,
  type Priority,
  type Status,
} from "@/lib/work"
import { Button } from "./ui/button"
import { Input } from "./ui/input"
import { FilterSelect, type SelectOption } from "./ui/select"

const toOptions = (labels: Record<string, string>): SelectOption[] =>
  Object.entries(labels).map(([value, label]) => ({ value, label }))

type Props = { data: WorkData; filters: Filters; set: SetParams }

export function FilterBar({ data, filters, set }: Props) {
  const wide = useWide()
  const searchRef = useRef<HTMLInputElement>(null)
  const active = chips(data, filters)
  const inSheet = active.filter((c) => c.key !== "q" && c.key !== "view").length

  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-0 flex-1 lg:max-w-64 lg:min-w-48">
          <SearchIcon
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            ref={searchRef}
            type="search"
            aria-label="Search jobs"
            placeholder="Search jobs"
            value={filters.q ?? ""}
            onChange={(e) => set({ q: e.target.value }, true)}
            className="px-9 [&::-webkit-search-cancel-button]:hidden"
          />
          {filters.q && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                set({ q: undefined }, true)
                searchRef.current?.focus()
              }}
              className="absolute top-0 right-0 grid size-11 place-items-center text-muted-foreground hover:text-foreground lg:size-9"
            >
              <XIcon className="size-4" aria-hidden />
            </button>
          )}
        </div>
        {wide ? (
          <FilterSelects data={data} filters={filters} set={set} />
        ) : (
          <FilterSheet count={inSheet}>
            <FilterSelects data={data} filters={filters} set={set} labelled />
          </FilterSheet>
        )}
      </div>

      {active.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {active.map(({ key, name, label }) => (
            <button
              key={key}
              type="button"
              aria-label={`Remove filter: ${name} ${label}`}
              onClick={() => {
                set({ [key]: undefined })
                focusContent()
              }}
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-muted px-3 text-xs font-medium transition-colors hover:bg-border lg:h-8"
            >
              <span>
                <span className="text-muted-foreground">{name}</span> {label}
              </span>
              <XIcon className="size-4" aria-hidden />
            </button>
          ))}
          <Button
            variant="ghost"
            className="lg:h-8"
            onClick={() => {
              set(NO_FILTERS)
              focusContent()
            }}
          >
            Clear all
          </Button>
        </div>
      )}
    </div>
  )
}

function FilterSelects({
  data,
  filters,
  set,
  labelled,
}: Props & { labelled?: boolean }) {
  // Brands sit under their client. A client with one brand needs no extra line.
  const clients = data.clients.flatMap((client) => [
    { value: `client:${client.name}`, label: client.name },
    ...(client.brands.length > 1
      ? client.brands.map((brand) => ({
          value: `brand:${brand}`,
          label: brand,
          indent: true,
        }))
      : []),
  ])
  const types = [...new Set(data.items.map((item) => item.type))].sort()

  const selects = [
    {
      label: "Client",
      anyLabel: "All clients",
      value: filters.brand
        ? `brand:${filters.brand}`
        : filters.client && `client:${filters.client}`,
      options: clients,
      onChange: (next?: string) => {
        const [kind, name] = next?.split(":") ?? []
        set({
          client: kind === "client" ? name : undefined,
          brand: kind === "brand" ? name : undefined,
        })
      },
    },
    {
      label: "Person",
      anyLabel: "Everyone",
      value: filters.person,
      options: data.people.map((p) => ({ value: p.initials, label: p.name })),
      onChange: (person?: string) => set({ person }),
    },
    {
      label: "Status",
      anyLabel: "Any status",
      value: filters.status,
      options: toOptions(STATUS_LABEL),
      onChange: (status?: string) => set({ status }),
    },
    {
      label: "Type",
      anyLabel: "Any type",
      value: filters.type,
      options: types.map((type) => ({ value: type, label: type })),
      onChange: (type?: string) => set({ type }),
    },
    {
      label: "Priority",
      anyLabel: "Any priority",
      value: filters.priority,
      options: toOptions(PRIORITY_LABEL),
      onChange: (priority?: string) => set({ priority }),
    },
  ]

  return selects.map((select) =>
    labelled ? (
      <div key={select.label} className="grid gap-1">
        <span aria-hidden className="text-xs text-muted-foreground">
          {select.label}
        </span>
        <FilterSelect {...select} />
      </div>
    ) : (
      <FilterSelect key={select.label} {...select} />
    )
  )
}

function FilterSheet({
  count,
  children,
}: {
  count: number
  children: React.ReactNode
}) {
  return (
    <Dialog.Root>
      <Dialog.Trigger render={<Button variant="outline" />}>
        <SlidersHorizontalIcon aria-hidden />
        Filters{count > 0 && ` (${count})`}
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-40 bg-black/50 transition-opacity duration-200 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup className="fixed inset-x-0 bottom-0 z-40 grid max-h-[85dvh] gap-4 overflow-y-auto rounded-t-xl border-t bg-popover p-4 pb-[max(16px,env(safe-area-inset-bottom))] transition-transform duration-200 ease-out data-ending-style:translate-y-full data-starting-style:translate-y-full">
          <Dialog.Title className="text-base font-semibold">
            Filters
          </Dialog.Title>
          {children}
          <Dialog.Close render={<Button />}>Show jobs</Dialog.Close>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function chips(data: WorkData, filters: Filters) {
  const all: { key: FilterKey; name: string; label?: string }[] = [
    {
      key: "view",
      name: "Showing",
      label: VIEW_LABEL[filters.view as keyof typeof VIEW_LABEL],
    },
    { key: "q", name: "Search", label: filters.q },
    { key: "client", name: "Client", label: filters.client },
    { key: "brand", name: "Brand", label: filters.brand },
    {
      key: "person",
      name: "Person",
      label:
        data.people.find((p) => p.initials === filters.person)?.name ??
        filters.person,
    },
    {
      key: "status",
      name: "Status",
      label: STATUS_LABEL[filters.status as Status] ?? filters.status,
    },
    { key: "type", name: "Type", label: filters.type },
    {
      key: "priority",
      name: "Priority",
      label: PRIORITY_LABEL[filters.priority as Priority] ?? filters.priority,
    },
  ]
  return all.filter((chip) => chip.label)
}
