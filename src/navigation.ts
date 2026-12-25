import { useLayoutEffect } from 'react'

// Only the innermost open view handles an Android back gesture.
const handlers = new Map<() => void, number>()
function dispatch() {
  let top = -1,
    back: (() => void) | undefined
  for (const [handler, level] of handlers) {
    if (level >= top) {
      top = level
      back = handler
    }
  }
  back?.()
}

export function useBack(back: () => void, level = 1, enabled = true) {
  useLayoutEffect(() => {
    if (!enabled) return
    if (!handlers.size) window.addEventListener('hyvolt-back', dispatch)
    handlers.set(back, level)
    return () => {
      handlers.delete(back)
      if (!handlers.size) window.removeEventListener('hyvolt-back', dispatch)
    }
  }, [back, level, enabled])
}
