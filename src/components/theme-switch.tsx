import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme } from "@/lib/theme"
import { Segmented } from "./ui/segmented"

const OPTIONS = [
  { value: "light", label: "Light", icon: <SunIcon aria-hidden /> },
  { value: "dark", label: "Dark", icon: <MoonIcon aria-hidden /> },
  { value: "system", label: "Auto", icon: <MonitorIcon aria-hidden /> },
] as const

export function ThemeSwitch() {
  const [theme, setTheme] = useTheme()
  return (
    <Segmented
      label="Theme"
      value={theme}
      onChange={setTheme}
      options={OPTIONS}
    />
  )
}
