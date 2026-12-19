import { useEffect, useState } from "react"
import { loadWork, type WorkData } from "./lib/load"
import type { Status } from "./lib/work"

const STATUS_LABELS: Record<Status, string> = {
  todo: "To do",
  in_progress: "In progress",
  client_review: "Client review",
  blocked: "Blocked",
  done: "Done",
}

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
    <div className="page">
      <aside className="sidebar">
        <div className="brand">Workspace</div>
        <p className="nav-label">Clients</p>
        {clients.map((c) => (
          <a key={c.name} className="nav-link" href="#">
            {c.name}
          </a>
        ))}
      </aside>
      <main className="main">
        <header className="page-head">
          <h1>All work</h1>
          <p className="subtitle">
            {items.length} items across {clients.length} clients
          </p>
        </header>
        <table className="work-table">
          <thead>
            <tr>
              {["ID", "Title", "Client", "Brand", "Type", "Status", "Priority", "Owners", "Due"].map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((i) => {
              const done = i.status === "done"
              const statusClass = done ? "done" : i.status === "todo" ? "todo" : ""
              return (
                <tr key={i.id} className={done ? "is-done" : ""}>
                  <td className="id">{i.id}</td>
                  <td className="title">{i.title}</td>
                  <td className="client">{i.client}</td>
                  <td className="brand-cell">{i.brand}</td>
                  <td className="type">{i.type}</td>
                  <td>
                    <span className={`status ${statusClass}`}>{STATUS_LABELS[i.status]}</span>
                  </td>
                  <td>
                    <span className={`priority ${i.priority}`}>{i.priority}</span>
                  </td>
                  <td className="owners">{i.owners.join(" · ")}</td>
                  <td className={`due ${!done && i.due < today ? "is-overdue" : ""}`}>{formatDue(i.due)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </main>
    </div>
  )
}
