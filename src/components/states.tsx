import type { ReactNode } from "react"
import { InboxIcon, SearchXIcon, WifiOffIcon } from "lucide-react"
import { cn } from "cn"
import { Button } from "./ui/button"

function Message({
  icon,
  title,
  children,
  action,
  ...props
}: {
  icon: ReactNode
  title: string
  children: ReactNode
  action?: ReactNode
  role?: "alert" | "status"
}) {
  return (
    <div
      {...props}
      className="grid justify-items-center gap-4 rounded-xl border bg-card px-4 py-16 text-center"
    >
      <span className="text-muted-foreground [&_svg]:size-6" aria-hidden>
        {icon}
      </span>
      <div className="grid gap-1">
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="max-w-96 text-balance text-muted-foreground">
          {children}
        </p>
      </div>
      {action}
    </div>
  )
}

export const NoWork = () => (
  <Message icon={<InboxIcon />} title="No work yet">
    Jobs show up here as soon as they are added: late work first, then what is
    due today, then anything stuck.
  </Message>
)

export const NoMatch = ({ onClear }: { onClear: () => void }) => (
  <Message
    role="status"
    icon={<SearchXIcon />}
    title="No jobs match these filters"
    action={
      <Button variant="outline" onClick={onClear}>
        Clear all filters
      </Button>
    }
  >
    Remove a filter or search for something else.
  </Message>
)

export const LoadFailed = ({ onRetry }: { onRetry: () => void }) => (
  <Message
    role="alert"
    icon={<WifiOffIcon />}
    title="The jobs did not load"
    action={<Button onClick={onRetry}>Try again</Button>}
  >
    Check your connection, then try again.
  </Message>
)

/** Same shape as the loaded page, so little moves when the data arrives. */
export function Loading() {
  const block = "animate-pulse rounded-xl bg-muted"
  return (
    <div className="grid gap-4" role="status">
      <span className="sr-only">Loading jobs</span>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-[2fr_1fr_1fr] lg:gap-4">
        <div className={cn(block, "col-span-2 h-42 lg:col-span-1 lg:h-39")} />
        <div className={cn(block, "h-36 lg:h-39")} />
        <div className={cn(block, "h-36 lg:h-39")} />
      </div>
      <div className="hidden grid-cols-[2fr_3fr] gap-4 lg:grid">
        <div className={cn(block, "h-42")} />
        <div className={cn(block, "h-42")} />
      </div>
      <div className={cn(block, "h-11 lg:hidden")} />
      <div className={cn(block, "h-96")} />
    </div>
  )
}
