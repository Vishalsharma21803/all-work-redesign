import { useState } from "react"

const KEY = "all-work:sidebar"

/** Starts open when there is room for it and the table. Remembers the choice. */
function startsOpen() {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved) return saved === "open"
  } catch {
    // Storage can be blocked; fall back to the screen size.
  }
  return innerWidth >= 1280
}

export function useSidebar() {
  const [open, setOpen] = useState(startsOpen)
  const toggle = () => {
    setOpen(!open)
    try {
      localStorage.setItem(KEY, open ? "closed" : "open")
    } catch {
      // The choice still applies to this visit.
    }
  }
  return [open, toggle] as const
}
