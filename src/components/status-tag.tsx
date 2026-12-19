import {
  CircleCheckIcon,
  CircleDashedIcon,
  CircleDotIcon,
  MessageSquareMoreIcon,
  OctagonXIcon,
} from "lucide-react"
import { cn } from "cn"
import { STATUS_LABEL, type Status } from "@/lib/work"

const LOOK = {
  todo: { icon: CircleDashedIcon, className: "text-muted-foreground" },
  in_progress: { icon: CircleDotIcon, className: "text-foreground" },
  client_review: {
    icon: MessageSquareMoreIcon,
    className: "bg-client-soft px-2 text-client-text",
  },
  blocked: {
    icon: OctagonXIcon,
    className: "bg-foreground px-2 text-background",
  },
  done: { icon: CircleCheckIcon, className: "text-done-text" },
}

/** Only the two stuck states are filled, so they stand out from moving work. */
export function StatusTag({ status }: { status: Status }) {
  const { icon: Icon, className } = LOOK[status]
  return (
    <span
      className={cn(
        "inline-flex h-6 w-fit items-center gap-1.5 rounded-md text-xs font-medium whitespace-nowrap",
        className
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  )
}
