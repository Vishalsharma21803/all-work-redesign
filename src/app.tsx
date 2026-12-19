import { useEffect, useState } from "react"
import { Shell } from "./components/shell"
import { loadWork, type WorkData } from "./lib/load"
import type { Status } from "./lib/work"

const STATUS_LABELS: Record<Status, string> = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
}

const COLUMNS = [
  "ID",
  "Title",
  "Client",
  "Type",
  "Status",
  "Priority",
  "Owners",
  "Due",
]

function formatDue(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  })
}

export function App() {
  const [data, setData] = useState<WorkData>()
  useEffect(() => {
    loadWork().then(setData)
  }, [])
  if (!data) return null

  const { items, clients, today } = data
  return (
    <Shell subtitle={`${items.length} jobs across ${clients.length} clients`}>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="w-full text-left">
          <thead className="text-xs text-muted-foreground">
            <tr>
              {COLUMNS.map((name) => (
                <th key={name} className="p-3 font-medium">
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((i) => (
              <tr key={i.id} className="border-t [&>td]:p-3">
                <td>{i.id}</td>
                <td>{i.title}</td>
                <td>{i.client}</td>
                <td>{i.type}</td>
                <td>{STATUS_LABELS[i.status]}</td>
                <td>{i.priority}</td>
                <td>{i.owners.join(", ")}</td>
                <td
                  className={
                    i.status !== "done" && i.due < today ? "text-late-text" : ""
                  }
                >
                  {formatDue(i.due)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Shell>
  )
}
