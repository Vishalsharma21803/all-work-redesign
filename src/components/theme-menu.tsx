import { Menu } from "@base-ui/react/menu"
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme, type Theme } from "@/lib/theme"
import { Button } from "./ui/button"

const OPTIONS = [
  { value: "light", label: "Light", icon: SunIcon },
  { value: "dark", label: "Dark", icon: MoonIcon },
  { value: "system", label: "Same as device", icon: MonitorIcon },
] as const

export function ThemeMenu() {
  const [theme, setTheme] = useTheme()
  return (
    <Menu.Root>
      <Menu.Trigger
        render={<Button variant="ghost" size="icon" aria-label="Theme" />}
      >
        <SunIcon className="dark:hidden" aria-hidden />
        <MoonIcon className="hidden dark:block" aria-hidden />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={4} className="z-50">
          <Menu.Popup className="origin-(--transform-origin) rounded-lg border bg-popover p-1 shadow-lg duration-150 ease-out outline-none data-ending-style:opacity-0 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95">
            <Menu.RadioGroup
              value={theme}
              onValueChange={(next: Theme) => setTheme(next)}
            >
              {OPTIONS.map(({ value, label, icon: Icon }) => (
                <Menu.RadioItem
                  key={value}
                  value={value}
                  closeOnClick
                  className="flex h-11 cursor-pointer items-center gap-2 rounded-md px-2 outline-none select-none data-highlighted:bg-muted lg:h-8"
                >
                  <Icon className="size-4 text-muted-foreground" aria-hidden />
                  <span className="min-w-28 flex-1">{label}</span>
                  <Menu.RadioItemIndicator>
                    <CheckIcon className="size-4" aria-hidden />
                  </Menu.RadioItemIndicator>
                </Menu.RadioItem>
              ))}
            </Menu.RadioGroup>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}
