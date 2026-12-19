import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import {
  matchesFilters,
  matchesView,
  parseFilters,
  type Filters,
} from "../src/lib/filters.ts"
import { groupWork, type Item } from "../src/lib/work.ts"

const { today, items } = JSON.parse(
  readFileSync(new URL("../data/work-items.json", import.meta.url), "utf8")
) as { today: string; items: Item[] }

const count = (filters: Filters) =>
  items.filter(
    (i) => matchesFilters(i, filters) && matchesView(i, today, filters.view)
  ).length

test("each filter narrows the real data", () => {
  assert.equal(count({}), 50)
  assert.equal(count({ client: "Sunrise Foods" }), 10)
  assert.equal(count({ brand: "Sunrise Oats" }), 7)
  assert.equal(count({ person: "SD" }), 13)
  assert.equal(count({ status: "blocked" }), 4)
  assert.equal(count({ type: "Thumbnail" }), 10)
  assert.equal(count({ priority: "urgent" }), 7)
  assert.equal(count({ q: "wrd-104" }), 1)
})

test("the three answers", () => {
  assert.equal(count({ view: "late" }), 10)
  assert.equal(count({ view: "today" }), 5)
  assert.equal(count({ view: "stuck" }), 12)
})

test("filters combine, and can match nothing", () => {
  assert.equal(count({ view: "late", person: "PS" }), 4)
  assert.equal(count({ view: "late", client: "Kestrel Motors" }), 0)
  assert.equal(count({ q: "oats captions" }), 2)
})

test("stuck view splits by who has to move", () => {
  const stuck = items.filter((i) => matchesView(i, today, "stuck"))
  assert.deepEqual(
    groupWork(stuck, today, "stuck").map((g) => [g.id, g.items.length]),
    [
      ["client_review", 8],
      ["blocked", 4],
    ]
  )
})

test("a half-typed search keeps its space", () => {
  assert.equal(parseFilters("?q=oats+").q, "oats ")
  assert.equal(count({ q: "oats " }), 7)
})

test("the URL is read safely", () => {
  assert.deepEqual(parseFilters("?client=Halo+Jewellers&q=&other=1"), {
    client: "Halo Jewellers",
  })
})
