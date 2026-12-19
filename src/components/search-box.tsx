import { useRef } from "react"
import { SearchIcon, XIcon } from "lucide-react"
import { cn } from "cn"
import type { SetParams } from "@/lib/filters"
import { Input } from "./ui/input"

export function SearchBox({
  value = "",
  set,
  className,
}: {
  value?: string
  set: SetParams
  className?: string
}) {
  const ref = useRef<HTMLInputElement>(null)
  return (
    <div className={cn("relative min-w-0 flex-1", className)}>
      <SearchIcon
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
      />
      <Input
        ref={ref}
        type="search"
        aria-label="Search jobs"
        placeholder="Search jobs, clients or IDs"
        value={value}
        onChange={(e) => set({ q: e.target.value }, true)}
        className="px-9 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            set({ q: undefined }, true)
            ref.current?.focus()
          }}
          className="absolute top-0 right-0 grid size-11 place-items-center text-muted-foreground hover:text-foreground lg:size-9"
        >
          <XIcon className="size-4" aria-hidden />
        </button>
      )}
    </div>
  )
}
