import { useEffect } from 'react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

/**
 * Exposes normalised pointer coordinates as CSS variables on the hero
 * container for parallax layers. When a follower element is supplied it is
 * also positioned next to the pointer.
 */
export function useFollowCursor(containerRef, followerRef, { offset = 18 } = {}) {
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    const container = containerRef.current
    const follower = followerRef?.current ?? null
    if (!container || reducedMotion) return undefined

    const finePointer = window.matchMedia('(pointer: fine)')
    const canHover = window.matchMedia('(hover: hover)')
    if (!finePointer.matches || !canHover.matches) return undefined

    let frame = 0
    let latestX = 0
    let latestY = 0

    const paint = () => {
      frame = 0
      if (!follower) return
      follower.style.transform = `translate3d(${latestX + offset}px, ${latestY + offset}px, 0)`
    }

    const handleMove = (event) => {
      const rect = container.getBoundingClientRect()
      latestX = event.clientX - rect.left
      latestY = event.clientY - rect.top

      container.style.setProperty('--pointer-x', `${(latestX / rect.width - 0.5).toFixed(4)}`)
      container.style.setProperty('--pointer-y', `${(latestY / rect.height - 0.5).toFixed(4)}`)

      if (!follower) return
      if (!frame) frame = window.requestAnimationFrame(paint)
      follower.style.opacity = '1'
    }

    const handleLeave = () => {
      if (!follower) return
      follower.style.opacity = '0'
    }

    container.addEventListener('pointermove', handleMove, { passive: true })
    container.addEventListener('pointerleave', handleLeave)

    return () => {
      container.removeEventListener('pointermove', handleMove)
      container.removeEventListener('pointerleave', handleLeave)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [containerRef, followerRef, offset, reducedMotion])
}
