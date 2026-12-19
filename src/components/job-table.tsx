import { cn } from "cn"
import {
  formatDate,
  isDueToday,
  isLate,
  PRIORITY_LABEL,
  type Item,
  type Person,
} from "@/lib/work"
import { DueTag } from "./due-tag"
import { PriorityMark } from "./priority-mark"
import { StatusTag } from "./status-tag"

const cell = "px-2 py-2 align-middle first:pl-4 last:pr-4"
const second = "block text-xs text-muted-foreground"

/**
 * Laptop view: every field in its own column. All sections share the same
 * widths, so columns line up down the page. Type gets a column once there is
 * room; until then it sits under the title. Priority does the same on a very
 * narrow table.
 */
export function JobTable({
  label,
  items,
  today,
  people,
}: {
  label: string
  items: Item[]
  today: string
  people: Map<string, Person>
}) {
  return (
    <table className="w-full table-fixed text-left">
      <caption className="sr-only">{label}</caption>
      <thead className="text-xs text-muted-foreground [&_th]:h-8 [&_th]:border-t [&_th]:bg-muted/50 [&_th]:px-2 [&_th]:font-medium [&_th:first-child]:pl-4 [&_th:last-child]:pr-4">
        <tr>
          <th scope="col" className="w-30 @6xl:w-36">
            Due
          </th>
          <th scope="col">Job</th>
          <th scope="col" className="w-[17%]">
            Client and brand
          </th>
          <th scope="col" className="hidden w-[11%] @6xl:table-cell">
            Type
          </th>
          <th scope="col" className="w-38 @6xl:w-44">
            Status
          </th>
          <th scope="col" className="hidden w-22 @4xl:table-cell @6xl:w-28">
            Priority
          </th>
          <th scope="col" className="w-[17%] @7xl:w-[19%]">
            Owners
          </th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr
            key={item.id}
            data-job
            className="border-t transition-colors hover:bg-muted/50"
          >
            <td className={cell}>
              <DueTag item={item} today={today} />
              {(isLate(item, today) || isDueToday(item, today)) && (
                <span className={cn(second, "mt-0.5")}>
                  {formatDate(item.due)}
                </span>
              )}
            </td>
            <th scope="row" className={cn(cell, "font-normal")}>
              <span className="block font-medium">{item.title}</span>
              <span className={second}>
                {item.id}
                <span className="@6xl:hidden"> · {item.type}</span>
                <span className="@4xl:hidden">
                  {" "}
                  · {PRIORITY_LABEL[item.priority]} priority
                </span>
              </span>
            </th>
            <td className={cell}>
              {item.client}
              <span className={second}>{item.brand}</span>
            </td>
            <td className={cn(cell, "hidden @6xl:table-cell")}>{item.type}</td>
            <td className={cell}>
              <StatusTag status={item.status} />
            </td>
            <td className={cn(cell, "hidden @4xl:table-cell")}>
              <PriorityMark priority={item.priority} />
            </td>
            <td className={cell}>
              {item.owners.map((initials) => (
                <span key={initials} className="block">
                  {people.get(initials)?.name ?? initials}
                  <span className="hidden text-xs text-muted-foreground @7xl:inline">
                    {" "}
                    · {people.get(initials)?.role}
                  </span>
                </span>
              ))}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
