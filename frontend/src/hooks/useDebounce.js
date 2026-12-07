import { useEffect, useState } from 'react'

export function useDebounce(value, delay = 250) {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    if (delay <= 0) return undefined

    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return delay <= 0 ? value : debounced
}
