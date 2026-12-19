import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

const isPhone = () => test.info().project.name === "phone"
const jobs = (page: Page) => page.locator("[data-job]")
const card = (page: Page, name: RegExp) => page.getByRole("button", { name })

async function pick(page: Page, filter: string, option: string) {
  if (isPhone()) await page.getByRole("button", { name: /^Filters/ }).click()
  await page.getByRole("combobox", { name: filter }).click()
  await page.getByRole("option", { name: option, exact: true }).click()
  if (isPhone()) await page.getByRole("button", { name: "Show jobs" }).click()
}

test("the three answers and the first late job need no scrolling", async ({
  page,
}) => {
  await page.goto("/")
  await expect(card(page, /^10\s*late$/)).toBeInViewport({ ratio: 1 })
  await expect(card(page, /^5\s*due today$/)).toBeInViewport({ ratio: 1 })
  await expect(card(page, /^12\s*stuck$/)).toBeInViewport({ ratio: 1 })
  await expect(jobs(page).first()).toBeInViewport({ ratio: 1 })
  await expect(jobs(page).first()).toContainText("4 days late")
})

test("a card filters the list, and Back undoes it", async ({ page }) => {
  await page.goto("/")
  await card(page, /^12\s*stuck$/).click()
  await expect(page).toHaveURL(/view=stuck/)
  await expect(jobs(page)).toHaveCount(12)
  await expect(
    page.getByRole("button", { name: /^Waiting on client\s*8$/ })
  ).toBeVisible()
  await page.goBack()
  await expect(page).not.toHaveURL(/view/)
})

for (const [filter, option, count] of [
  ["Client", "Kestrel Motors", 10],
  ["Client", "Sunrise Oats", 7],
  ["Person", "Pranav Shah", 10],
  ["Status", "Done", 9],
  ["Type", "Colour Grade", 3],
  ["Priority", "Urgent", 7],
] as const) {
  test(`filter ${filter}: ${option}`, async ({ page }) => {
    await page.goto("/")
    await pick(page, filter, option)
    await expect(jobs(page)).toHaveCount(count)
    await page.reload()
    await expect(jobs(page)).toHaveCount(count)
    await page.getByRole("button", { name: "Clear all" }).click()
    await expect(
      page.getByText("50 jobs across 5 clients", { exact: true })
    ).toBeVisible()
  })
}

test("search accepts spaces and reports no match", async ({ page }) => {
  await page.goto("/")
  const search = page.getByRole("searchbox", { name: "Search jobs" })
  await search.pressSequentially("oats captions")
  await expect(search).toHaveValue("oats captions")
  await expect(jobs(page)).toHaveCount(2)
  await search.fill("nothing like this")
  await expect(page.getByText("No jobs match these filters")).toBeVisible()
  await page.getByRole("button", { name: "Clear all filters" }).click()
  await expect(search).toHaveValue("")
})

test("a person on the late card shows their late work", async ({ page }) => {
  await page.goto("/")
  await card(page, /^Pranav\s*4\s*late$/).click()
  await expect(jobs(page)).toHaveCount(4)
  await card(page, /^Pranav\s*4\s*late$/).click()
  await expect(page).not.toHaveURL(/person|view/)
})

test("every field of a job can be read", async ({ page }) => {
  await page.goto("/?q=WRD-104")
  const row = jobs(page).first()
  if (isPhone()) {
    const button = row.getByRole("button")
    await button.focus()
    await page.keyboard.press("Enter")
    await expect(button).toHaveAttribute("aria-expanded", "true")
  }
  for (const text of [
    "WRD-104",
    "Instagram captions for Sunrise Oats reels",
    "Sunrise Foods",
    "Sunrise Oats",
    "Caption Copy",
    "Waiting on client",
    "Urgent",
    "Mihir Kapoor",
    "Pranav Shah",
    "Tue 17 Nov",
  ]) {
    await expect(row).toContainText(text)
  }
})

test("a closed section opens again when a filter needs it", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByRole("button", { name: /^Late\s*10$/ }).click()
  await card(page, /^10\s*late$/).click()
  await expect(page.getByText("WRD-128")).toBeVisible()
})

test("show fewer goes back to the top of its section", async ({ page }) => {
  await page.goto("/?data=5x")
  await page.getByRole("button", { name: "Show all 50" }).first().click()
  await page.getByRole("button", { name: "Show fewer" }).click()
  await expect(
    page.getByRole("button", { name: /^Late\s*50$/ })
  ).toBeInViewport()
})

test("removing a filter keeps keyboard focus in the page", async ({ page }) => {
  await page.goto("/?person=PS")
  await page.getByRole("button", { name: "Clear all" }).press("Enter")
  await expect(page.locator("#content")).toBeFocused()
})

test("later and done work is one click away", async ({ page }) => {
  await page.goto("/")
  const done = page.getByRole("button", { name: /^Done\s*9$/ })
  await expect(done).toHaveAttribute("aria-expanded", "false")
  await done.click()
  await expect(page.getByText("WRD-150")).toBeVisible()
})

test("normal, empty and 5x data", async ({ page }) => {
  await page.goto("/")
  await page.getByText("Empty", { exact: true }).click()
  await expect(page.getByText("No work yet")).toBeVisible()
  await page.getByText("5x", { exact: true }).click()
  await expect(page.getByText("250 jobs across 5 clients")).toBeVisible()
  await expect(card(page, /^50\s*late$/)).toBeVisible()
  await page.getByRole("button", { name: "Show all 50" }).first().click()
  await expect(page.getByText("WRD-323")).toBeVisible()
  await page.getByRole("contentinfo").getByText("Normal").click()
  await expect(
    page.getByText("50 jobs across 5 clients", { exact: true })
  ).toBeVisible()
})

test("the charts filter the list", async ({ page }) => {
  await page.goto("/")
  if (isPhone()) await page.getByText("By client and by day").click()
  await page.getByRole("button", { name: /1 stuck, 4 on track.*Today/ }).click()
  await expect(jobs(page)).toHaveCount(5)
  // On a phone the charts sit below the list, so the page goes to the result.
  await expect(jobs(page).first()).toBeInViewport()
  // Late work has no future day, so a card replaces the day.
  await card(page, /^10\s*late$/).click()
  await expect(jobs(page)).toHaveCount(10)
  await page.getByRole("button", { name: "Clear all" }).click()
  await page.getByRole("button", { name: /^Sunrise Foods.*on track/ }).click()
  await expect(jobs(page)).toHaveCount(10)
})

test("the sidebar folds to icons and stays folded", async ({ page }) => {
  test.skip(isPhone(), "a phone has a menu instead")
  await page.goto("/")
  const sidebar = page.locator("aside")
  const toggle = page.getByRole("button", { name: "Sidebar" })
  await expect(sidebar).toHaveCSS("width", "272px")
  await toggle.click()
  await expect(sidebar).toHaveCSS("width", "64px")
  await page.reload()
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
  await sidebar.getByRole("button", { name: /^Kestrel Motors/ }).click()
  await expect(jobs(page)).toHaveCount(10)
})

test("the phone menu filters and closes", async ({ page }) => {
  test.skip(!isPhone(), "a laptop has the sidebar")
  await page.goto("/")
  await page.getByRole("button", { name: "Menu" }).click()
  await page.getByRole("button", { name: /^Bloom Skincare/ }).click()
  await expect(page.getByRole("dialog")).toBeHidden()
  await expect(page).toHaveURL(/client=Bloom/)
})

test("no sideways scroll, and jobs on the first screen, at every size", async ({
  page,
}) => {
  for (const [width, height] of isPhone()
    ? [
        [360, 740],
        [375, 812],
      ]
    : [
        [1024, 768],
        [1366, 768],
        [1920, 1080],
      ]) {
    await page.setViewportSize({ width, height })
    await page.goto("/")
    await expect(jobs(page).first()).toBeInViewport({ ratio: 1 })
    const extra = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth
    )
    expect(extra).toBeLessThanOrEqual(0)
  }
})

test("the content uses the full width of a big screen", async ({ page }) => {
  test.skip(isPhone(), "big screens only")
  await page.setViewportSize({ width: 2560, height: 1440 })
  await page.goto("/")
  await expect(jobs(page).first()).toBeVisible()
  const box = await page.locator("main").boundingBox()
  expect(box!.width).toBeGreaterThan(2250)
})

test("a failed load can be retried", async ({ page }) => {
  await page.route("**/work-items*.json", (route) => route.abort())
  await page.goto("/")
  await expect(page.getByText("The jobs did not load")).toBeVisible()
  await page.unroute("**/work-items*.json")
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(card(page, /^10\s*late$/)).toBeVisible()
})

test("the theme follows the device until one is picked", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" })
  await page.goto("/")
  await expect(page.locator("html")).toHaveClass(/dark/)
  await page.getByRole("button", { name: "Theme" }).click()
  await page.getByRole("menuitemradio", { name: "Light" }).click()
  await expect(page.locator("html")).not.toHaveClass(/dark/)
  await page.reload()
  await expect(page.locator("html")).not.toHaveClass(/dark/)
})

for (const colorScheme of ["light", "dark"] as const) {
  for (const path of [
    "/",
    "/?data=empty",
    "/?data=5x",
    "/?view=stuck&person=SD",
    "/?due=2026-11-22",
  ]) {
    test(`accessible and no sideways scroll: ${path} ${colorScheme}`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" })
      await page.goto(path)
      await page.getByText("Demo data").first().waitFor()
      const { violations } = await new AxeBuilder({ page }).analyze()
      expect(violations.map((v) => `${v.id}: ${v.nodes[0].target}`)).toEqual([])
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - innerWidth
      )
      expect(extra).toBeLessThanOrEqual(0)
    })
  }
}
