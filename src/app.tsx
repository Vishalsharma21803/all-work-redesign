import { useEffect, useMemo, useState } from "react"
import { JobSection } from "./components/job-section"
import { Shell } from "./components/shell"
import { loadWork, type WorkData } from "./lib/load"
import { groupWork } from "./lib/work"

export function App() {
  const [data, setData] = useState<WorkData>()
  useEffect(() => {
    loadWork().then(setData)
  }, [])
  const people = useMemo(
    () => new Map(data?.people.map((p) => [p.initials, p])),
    [data]
  )
  if (!data) return null

  const { items, clients, today } = data
  return (
    <Shell subtitle={`${items.length} jobs across ${clients.length} clients`}>
      <div className="grid gap-4">
        {groupWork(items, today).map((group) => (
          <JobSection
            key={group.id}
            group={group}
            today={today}
            people={people}
          />
        ))}
      </div>
    </Shell>
  )
}
