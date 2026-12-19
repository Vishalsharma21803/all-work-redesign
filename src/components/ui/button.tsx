import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg border text-sm font-medium whitespace-nowrap transition-[background-color,border-color,scale] duration-150 select-none active:scale-[0.98] lg:h-9 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-foreground px-4 text-background hover:bg-foreground/85",
        outline: "border-input bg-card px-3 hover:bg-muted",
        ghost:
          "border-transparent px-3 text-muted-foreground hover:bg-muted hover:text-foreground",
      },
      size: { default: "", icon: "w-11 px-0 lg:w-9" },
    },
    defaultVariants: { variant: "default" },
  }
)

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return (
    <button
      type={type}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}
