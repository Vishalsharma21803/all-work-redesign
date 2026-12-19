import type { Client, Item, Person } from "./work"

const WORK_URL = new URL("../../data/work-items.json", import.meta.url)
const PEOPLE_URL = new URL(
  "../../data/people-and-clients.json",
  import.meta.url
)

export type WorkData = {
  today: string
  items: Item[]
  people: Person[]
  clients: Client[]
}

async function getJson<T>(url: URL): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`${url.pathname} answered ${res.status}`)
  return res.json()
}

export async function loadWork(): Promise<WorkData> {
  const [work, directory] = await Promise.all([
    getJson<Pick<WorkData, "today" | "items">>(WORK_URL),
    getJson<Pick<WorkData, "people" | "clients">>(PEOPLE_URL),
  ])
  return { ...work, ...directory }
}
