import { useEffect, useRef } from 'react'

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function useFocusTrap(
  active,
  { containerRef, initialFocusRef, onEscape, returnFocus = true } = {},
) {
  const escapeRef = useRef(onEscape)

  useEffect(() => {
    escapeRef.current = onEscape
  }, [onEscape])

  useEffect(() => {
    if (!active) return undefined

    const container = containerRef.current
    if (!container) return undefined

    const previousActive =
      document.activeElement instanceof HTMLElement &&
      !container.contains(document.activeElement)
        ? document.activeElement
        : null

    const getFocusable = () =>
      Array.from(container.querySelectorAll(FOCUSABLE)).filter(
        (element) =>
          element.getAttribute('aria-hidden') !== 'true' && element.offsetParent !== null,
      )

    const focusInitial = () => {
      const target = initialFocusRef?.current ?? getFocusable()[0] ?? container
      target?.focus({ preventScroll: true })
    }

    const focusTimer = window.setTimeout(focusInitial, 30)

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        escapeRef.current?.()
        return
      }

      if (event.key !== 'Tab') return

      const focusable = getFocusable()
      if (focusable.length === 0) {
        event.preventDefault()
        container.focus({ preventScroll: true })
        return
      }

      const first = focusable[0]
      const last = focusable[focusable.length - 1]

      if (!container.contains(document.activeElement)) {
        event.preventDefault()
        first.focus()
        return
      }

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const handleFocusIn = (event) => {
      if (!container.contains(event.target)) focusInitial()
    }

    document.addEventListener('keydown', handleKeyDown)
    document.addEventListener('focusin', handleFocusIn)

    return () => {
      window.clearTimeout(focusTimer)
      document.removeEventListener('keydown', handleKeyDown)
      document.removeEventListener('focusin', handleFocusIn)
      if (returnFocus && previousActive?.isConnected) {
        previousActive.focus({ preventScroll: true })
      }
    }
  }, [active, containerRef, initialFocusRef, returnFocus])
}
