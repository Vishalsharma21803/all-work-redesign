import { Select as SelectPrimitive } from "@base-ui/react/select"
import { CheckIcon, ChevronDownIcon } from "lucide-react"
import { cn } from "cn"

export type SelectOption = { value: string; label: string; indent?: boolean }

const ANY = "any"

/** A filter that starts on "any". Picking "any" clears it. */
export function FilterSelect({
  label,
  anyLabel,
  value,
  onChange,
  options,
  className,
}: {
  label: string
  anyLabel: string
  value?: string
  onChange: (value?: string) => void
  options: readonly SelectOption[]
  className?: string
}) {
  const items = [{ value: ANY, label: anyLabel }, ...options]
  return (
    <SelectPrimitive.Root
      items={items}
      value={value ?? ANY}
      onValueChange={(next) =>
        onChange(next === ANY || !next ? undefined : next)
      }
    >
      <SelectPrimitive.Trigger
        aria-label={label}
        className={cn(
          "flex h-11 items-center justify-between gap-2 rounded-lg border border-input bg-card pr-2 pl-3 text-left text-sm whitespace-nowrap transition-colors select-none hover:border-ring data-popup-open:border-ring lg:h-9",
          value ? "border-foreground font-medium" : "text-muted-foreground",
          className
        )}
      >
        <SelectPrimitive.Value className="truncate" />
        <SelectPrimitive.Icon
          render={
            <ChevronDownIcon className="size-4 shrink-0 text-muted-foreground" />
          }
        />
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Positioner
          sideOffset={4}
          align="start"
          alignItemWithTrigger={false}
          className="z-50"
        >
          <SelectPrimitive.Popup className="max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-y-auto rounded-lg border bg-popover p-1 shadow-lg duration-150 ease-out outline-none data-ending-style:opacity-0 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95">
            <SelectPrimitive.List>
              {items.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  className={cn(
                    "flex h-11 cursor-pointer items-center gap-6 rounded-md pr-2 pl-2 text-sm outline-none select-none data-highlighted:bg-muted lg:h-8",
                    "indent" in option && option.indent && "pl-6"
                  )}
                >
                  <SelectPrimitive.ItemText className="flex-1 whitespace-nowrap">
                    {option.label}
                  </SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator>
                    <CheckIcon className="size-4" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.List>
          </SelectPrimitive.Popup>
        </SelectPrimitive.Positioner>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}
