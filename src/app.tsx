import { useEffect, useMemo, useState } from "react"
import { AnswerCards } from "./components/answer-cards"
import { AMOUNTS, DataSwitch } from "./components/data-switch"
import { FilterBar, FilterSelects } from "./components/filter-bar"
import { JobSection } from "./components/job-section"
import { Overview } from "./components/overview"
import { SearchBox } from "./components/search-box"
import { Shell } from "./components/shell"
import { SideNav } from "./components/side-nav"
import { LoadFailed, Loading, NoMatch, NoWork } from "./components/states"
import {
  matchesFilters,
  matchesView,
  NO_FILTERS,
  parseFilters,
  useUrl,
} from "./lib/filters"
import { loadWork, type WorkData } from "./lib/load"
import { useWide } from "./lib/use-wide"
import { focusContent } from "./lib/focus"
import { formatDate, formatLongDate, groupWork, multiply } from "./lib/work"

export function App() {
  const [data, setData] = useState<WorkData | "failed">()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let ignore = false
    loadWork().then(
      (loaded) => ignore || setData(loaded),
      () => ignore || setData("failed")
    )
    return () => {
      ignore = true
    }
  }, [attempt])

  if (data && data !== "failed") return <AllWork data={data} />
  return (
    <Shell title="All work">
      {data === "failed" ? (
        <LoadFailed
          onRetry={() => {
            setData(undefined)
            setAttempt(attempt + 1)
          }}
        />
      ) : (
        <Loading />
      )}
    </Shell>
  )
}

function AllWork({ data: loaded }: { data: WorkData }) {
  const { search, set } = useUrl()
  const filters = useMemo(() => parseFilters(search, loaded), [search, loaded])
  const requested = new URLSearchParams(search).get("data")
  const amount = AMOUNTS.find((a) => a === requested) ?? "normal"

  const data = useMemo(() => {
    if (amount === "empty") return { ...loaded, items: [] }
    if (amount === "5x") return { ...loaded, items: multiply(loaded.items, 5) }
    return loaded
  }, [loaded, amount])
  const { items, today } = data

  const people = useMemo(
    () => new Map(data.people.map((p) => [p.initials, p])),
    [data]
  )
  const matching = useMemo(
    // Cards ignore a picked day, or they would claim that nothing is late.
    () =>
      items.filter((item) =>
        matchesFilters(item, { ...filters, due: undefined })
      ),
    [items, filters]
  )
  const groups = useMemo(
    () =>
      groupWork(
        matching.filter(
          (item) =>
            matchesFilters(item, filters) &&
            matchesView(item, today, filters.view)
        ),
        today,
        filters.view
      ),
    [matching, today, filters]
  )
  const shown = groups.reduce((sum, group) => sum + group.items.length, 0)
  const filtering = Object.keys(filters).length > 0

  const wide = useWide()
  const overview = <Overview data={data} filters={filters} set={set} />

  const clearFilters = () => {
    set(NO_FILTERS)
    focusContent()
  }

  const shell = {
    title: "All work",
    date: wide ? formatLongDate(today) : formatDate(today),
    nav: (options: { folded?: boolean; onPick?: () => void }) => (
      <SideNav data={data} filters={filters} set={set} {...options} />
    ),
    footer: (
      <>
        <p>
          {items.length} {items.length === 1 ? "job" : "jobs"} in the tracker.
          Data as of {formatDate(today)}.
        </p>
        <DataSwitch
          value={amount}
          onChange={(next) =>
            set({ data: next === "normal" ? undefined : next })
          }
        />
      </>
    ),
  }

  if (items.length === 0) {
    return (
      <Shell {...shell} subtitle="0 jobs">
        <NoWork />
      </Shell>
    )
  }

  return (
    <Shell
      {...shell}
      actions={
        wide && <FilterSelects data={data} filters={filters} set={set} />
      }
      search={<SearchBox value={filters.q} set={set} className="max-w-md" />}
      subtitle={
        filtering
          ? `${shown} of ${items.length} jobs`
          : `${items.length} jobs across ${data.clients.length} clients`
      }
    >
      <div className="grid gap-4">
        <AnswerCards
          items={matching}
          today={today}
          people={people}
          filters={filters}
          set={set}
        />
        {wide && overview}
        <FilterBar data={data} filters={filters} set={set} />
        {shown === 0 && <NoMatch onClear={clearFilters} />}
        {groups.map((group) => (
          <JobSection
            // A new filter starts fresh, so a section closed earlier cannot
            // hide its matches.
            key={`${group.id} ${JSON.stringify({ ...filters, q: filters.q?.trim() })}`}
            group={group}
            today={today}
            people={people}
            openAll={filtering}
          />
        ))}
        {/* On a phone the jobs come first. */}
        {!wide && overview}
      </div>
    </Shell>
  )
}
