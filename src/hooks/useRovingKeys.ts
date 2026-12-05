import { useRef, type KeyboardEvent } from 'react'

/** A row of toggle buttons with one Tab stop (the selected button); arrow keys move from the focused one. */
export function useRovingKeys<T extends string>(ids: readonly T[], current: T, set: (id: T) => void) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const focused = refs.current.indexOf(event.target as HTMLButtonElement)
    const i = focused >= 0 ? focused : ids.indexOf(current)
    const n = ids.length
    const next = event.key === 'ArrowRight' ? (i + 1) % n : event.key === 'ArrowLeft' ? (i + n - 1) % n : event.key === 'Home' ? 0 : event.key === 'End' ? n - 1 : -1
    if (next < 0) return
    event.preventDefault()
    set(ids[next])
    // focus() alone would re-center the page; preventScroll plus a 'nearest' scroll moves only as far as needed and
    // respects the page's scroll-padding, so the button never ends up under the sticky contents bar.
    const button = refs.current[next]
    button?.focus({ preventScroll: true })
    button?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  const tabIndex = (id: T) => (id === current ? 0 : -1)
  return { refs, onKeyDown, tabIndex }
}
