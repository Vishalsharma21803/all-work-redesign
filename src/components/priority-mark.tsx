import { ChevronsUpIcon, ChevronUpIcon } from "lucide-react"
import { PRIORITY_LABEL, type Priority } from "@/lib/work"

const ICON = { urgent: ChevronsUpIcon, high: ChevronUpIcon }

/** Urgent and high are marked. Normal and low stay quiet. */
export function PriorityMark({ priority }: { priority: Priority }) {
  const label = PRIORITY_LABEL[priority]
  if (priority !== "urgent" && priority !== "high")
    return <span className="text-xs text-muted-foreground">{label}</span>
  const Icon = ICON[priority]
  return (
    <span className="inline-flex items-center gap-0.5 text-xs font-semibold">
      <Icon className="-ml-0.5 size-4" aria-hidden />
      {label}
    </span>
  )
}
