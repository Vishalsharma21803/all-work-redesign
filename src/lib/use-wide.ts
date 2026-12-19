import { useSyncExternalStore } from "react"

const query = matchMedia("(min-width: 1024px)")

function subscribe(onChange: () => void) {
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

/** True at the width where the sidebar fits. Same breakpoint as `lg:`. */
export const useWide = () =>
  useSyncExternalStore(subscribe, () => query.matches)
