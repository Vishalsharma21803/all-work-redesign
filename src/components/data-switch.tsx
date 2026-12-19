import { Segmented } from "./ui/segmented"

export const AMOUNTS = ["normal", "empty", "5x"] as const
export type Amount = (typeof AMOUNTS)[number]

const OPTIONS = [
  { value: "normal", label: "Normal" },
  { value: "empty", label: "Empty" },
  { value: "5x", label: "5x" },
] as const

/** Not part of the tracker. It shows how the page copes with other amounts. */
export function DataSwitch({
  value,
  onChange,
}: {
  value: Amount
  onChange: (value: Amount) => void
}) {
  return (
    <div className="flex items-center gap-3 max-lg:w-full">
      <span aria-hidden className="text-xs text-muted-foreground">
        Demo data
      </span>
      <Segmented
        label="Demo data"
        value={value}
        onChange={onChange}
        options={OPTIONS}
        className="max-lg:flex-1"
      />
    </div>
  )
}
