import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import {
  byLoad,
  formatDue,
  groupWork,
  multiply,
  nextDays,
  sectionOf,
  type Item,
} from "../src/lib/work.ts"

const { today, items } = JSON.parse(
  readFileSync(new URL("../data/work-items.json", import.meta.url), "utf8")
) as { today: string; items: Item[] }

const job = (over: Partial<Item>): Item => ({ ...items[0], ...over })

test("every job lands in exactly one section", () => {
  const groups = groupWork(items, today)
  assert.deepEqual(
    groups.map((g) => [g.id, g.items.length]),
    [
      ["late", 10],
      ["today", 5],
      ["stuck", 7],
      ["soon", 10],
      ["later", 9],
      ["done", 9],
    ]
  )
  const ids = groups.flatMap((g) => g.items.map((i) => i.id))
  assert.equal(new Set(ids).size, items.length)
})

test("done work is never late", () => {
  const item = job({ status: "done", due: "2026-11-01" })
  assert.equal(sectionOf(item, today), "done")
})

test("late wins over blocked, and due today is not late", () => {
  assert.equal(
    sectionOf(job({ status: "blocked", due: "2026-11-19" }), today),
    "late"
  )
  assert.equal(
    sectionOf(job({ status: "blocked", due: today }), today),
    "today"
  )
  assert.equal(
    sectionOf(job({ status: "blocked", due: "2026-11-21" }), today),
    "stuck"
  )
})

test("next 3 days ends on the third day", () => {
  assert.equal(
    sectionOf(job({ status: "todo", due: "2026-11-23" }), today),
    "soon"
  )
  assert.equal(
    sectionOf(job({ status: "todo", due: "2026-11-24" }), today),
    "later"
  )
})

test("oldest late work comes first, then priority", () => {
  const late = groupWork(items, today)[0].items
  assert.equal(late[0].due, "2026-11-16")
  const dueOn17 = late.filter((i) => i.due === "2026-11-17")
  assert.deepEqual(
    dueOn17.map((i) => i.priority),
    ["urgent", "normal"]
  )
})

test("due dates read as words", () => {
  assert.equal(
    formatDue(job({ status: "todo", due: "2026-11-16" }), today),
    "4 days late"
  )
  assert.equal(
    formatDue(job({ status: "todo", due: "2026-11-19" }), today),
    "1 day late"
  )
  assert.equal(formatDue(job({ status: "todo", due: today }), today), "Today")
  assert.equal(
    formatDue(job({ status: "todo", due: "2026-11-21" }), today),
    "Sat 21 Nov"
  )
})

test("5x keeps every job unique and every section five times as big", () => {
  const many = multiply(items, 5)
  assert.equal(many.length, 250)
  assert.equal(new Set(many.map((i) => i.id)).size, 250)
  assert.deepEqual(
    groupWork(many, today).map((g) => g.items.length),
    [50, 25, 35, 50, 45, 45]
  )
})

test("open work splits into late, stuck and on track", () => {
  assert.deepEqual(byLoad(items, today), { late: 10, stuck: 8, moving: 23 })
})

test("the next days cross into a new month", () => {
  const days = nextDays(today, 14)
  assert.equal(days[0], "2026-11-20")
  assert.equal(days[11], "2026-12-01")
  assert.equal(days[13], "2026-12-03")
})
