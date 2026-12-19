import { cn } from "cn"
import { formatDue, isDueToday, isLate, type Item } from "@/lib/work"

export function DueTag({ item, today }: { item: Item; today: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-6 w-fit items-center rounded-md text-xs font-medium whitespace-nowrap tabular-nums",
        isLate(item, today) &&
          "bg-late px-2 font-semibold text-late-foreground",
        isDueToday(item, today) &&
          "bg-today-soft px-2 font-semibold text-today-text",
        item.status === "done" && "text-muted-foreground"
      )}
    >
      {formatDue(item, today)}
    </span>
  )
}
