import * as React from "react"
import { cn } from "cn"

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "h-11 w-full min-w-0 rounded-lg border border-input bg-card px-3 text-base transition-colors placeholder:text-muted-foreground hover:border-ring lg:h-9 lg:text-sm",
        className
      )}
      {...props}
    />
  )
}
