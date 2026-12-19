import { useEffect, useMemo, useState } from "react"
import { AnswerCards } from "./components/answer-cards"
import { ClientNav } from "./components/client-nav"
import { AMOUNTS, DataSwitch } from "./components/data-switch"
import { FilterBar } from "./components/filter-bar"
import { JobSection } from "./components/job-section"
import { Shell } from "./components/shell"
import { LoadFailed, Loading, NoMatch, NoWork } from "./components/states"
import {
  matchesFilters,
  matchesView,
  NO_FILTERS,
  parseFilters,
  useUrl,
} from "./lib/filters"
import { loadWork, type WorkData } from "./lib/load"
import { focusContent } from "./lib/focus"
import { groupWork, multiply } from "./lib/work"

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
    <Shell controls={<div className="h-12 max-lg:w-full lg:h-9" />}>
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
    () => items.filter((item) => matchesFilters(item, filters)),
    [items, filters]
  )
  const groups = useMemo(
    () =>
      groupWork(
        matching.filter((item) => matchesView(item, today, filters.view)),
        today,
        filters.view
      ),
    [matching, today, filters.view]
  )
  const shown = groups.reduce((sum, group) => sum + group.items.length, 0)
  const filtering = Object.keys(filters).length > 0

  const clearFilters = () => {
    set(NO_FILTERS)
    focusContent()
  }

  const controls = (
    <DataSwitch
      value={amount}
      onChange={(next) => set({ data: next === "normal" ? undefined : next })}
    />
  )

  if (items.length === 0) {
    return (
      <Shell subtitle="0 jobs" controls={controls}>
        <NoWork />
      </Shell>
    )
  }

  return (
    <Shell
      subtitle={
        filtering
          ? `${shown} of ${items.length} jobs`
          : `${items.length} jobs across ${data.clients.length} clients`
      }
      controls={controls}
      sidebar={<ClientNav data={data} filters={filters} set={set} />}
    >
      <div className="grid gap-4">
        <AnswerCards
          items={matching}
          today={today}
          people={people}
          filters={filters}
          set={set}
        />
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
      </div>
    </Shell>
  )
}
