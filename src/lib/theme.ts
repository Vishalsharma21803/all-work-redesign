import { useEffect, useState } from "react"

const KEY = "all-work:theme"
export type Theme = "light" | "dark" | "system"

function savedTheme(): Theme {
  try {
    const saved = localStorage.getItem(KEY)
    return saved === "light" || saved === "dark" ? saved : "system"
  } catch {
    return "system"
  }
}

/** The theme choice. "system" follows the device, also while the page is open. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(savedTheme)

  useEffect(() => {
    const query = matchMedia("(prefers-color-scheme: dark)")
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && query.matches)
      document.documentElement.classList.toggle("dark", dark)
    }
    apply()
    query.addEventListener("change", apply)
    return () => query.removeEventListener("change", apply)
  }, [theme])

  const choose = (next: Theme) => {
    setTheme(next)
    try {
      if (next === "system") localStorage.removeItem(KEY)
      else localStorage.setItem(KEY, next)
    } catch {
      // Storage can be blocked; the choice still applies to this visit.
    }
  }
  return [theme, choose] as const
}
