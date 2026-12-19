import { useId } from "react"
import { cn } from "cn"

type Option<T extends string> = {
  value: T
  label: string
  icon?: React.ReactNode
}

/** A few choices, one picked. Native radios give the arrow keys for free. */
export function Segmented<T extends string>({
  label,
  value,
  onChange,
  options,
  className,
}: {
  label: string
  value: T
  onChange: (value: T) => void
  options: readonly Option<T>[]
  className?: string
}) {
  const name = useId()
  return (
    <fieldset
      className={cn("relative flex rounded-lg bg-muted p-0.5", className)}
    >
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className="relative flex h-11 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors hover:text-foreground has-checked:bg-card has-checked:text-foreground has-checked:shadow-sm has-focus-visible:outline-2 has-focus-visible:outline-ring lg:h-8 [&_svg]:size-4"
        >
          <input
            type="radio"
            name={name}
            className="sr-only"
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />
          {option.icon}
          {option.label}
        </label>
      ))}
    </fieldset>
  )
}
