/** For buttons that remove themselves, so keyboard focus is not lost. */
export const focusContent = () =>
  document.getElementById("content")?.focus({ preventScroll: true })
