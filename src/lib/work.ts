export type Status =
  | "todo"
  | "in_progress"
  | "client_review"
  | "blocked"
  | "done"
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
