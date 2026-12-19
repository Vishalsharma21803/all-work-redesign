import { useEffect, useMemo, useState } from "react"
import { AnswerCards } from "./components/answer-cards"
import { ClientNav } from "./components/client-nav"
import { FilterBar } from "./components/filter-bar"
import { JobSection } from "./components/job-section"
import { Shell } from "./components/shell"
import { Button } from "./components/ui/button"
import { matchesFilters, matchesView, NO_FILTERS, useUrl } from "./lib/filters"
import { loadWork, type WorkData } from "./lib/load"
import { groupWork } from "./lib/work"

export function App() {
  const [data, setData] = useState<WorkData>()
  useEffect(() => {
    loadWork().then(setData)
  }, [])
  if (!data) return null
  return <AllWork data={data} />
}

function AllWork({ data }: { data: WorkData }) {
  const { items, today } = data
  const { filters, set } = useUrl()
  const people = useMemo(
    () => new Map(data.people.map((p) => [p.initials, p])),
    [data]
  )
  const matching = useMemo(
    () => items.filter((item) => matchesFilters(item, filters)),
    [items, filters]
  )
  const shown = matching.filter((item) =>
    matchesView(item, today, filters.view)
  )
  const filtering = Object.keys(filters).length > 0

  return (
    <Shell
      subtitle={
        filtering
          ? `${shown.length} of ${items.length} jobs`
          : `${items.length} jobs across ${data.clients.length} clients`
      }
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
        {shown.length === 0 && (
          <div className="grid justify-items-center gap-4 rounded-xl border bg-card px-4 py-16 text-center">
            <p className="text-base font-semibold">
              No jobs match these filters
            </p>
            <Button variant="outline" onClick={() => set(NO_FILTERS)}>
              Clear all filters
            </Button>
          </div>
        )}
        {groupWork(shown, today, filters.view).map((group) => (
          <JobSection
            key={group.id}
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
