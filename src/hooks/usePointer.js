import { useEffect } from 'react'
import { frame } from '../store/useStore'

/** Feeds normalised pointer coords into the per-frame bridge object. */
export function usePointer() {
  useEffect(() => {
    const onMove = (e) => {
      const t = e.touches?.[0] ?? e
      frame.pointer.x = (t.clientX / window.innerWidth) * 2 - 1
      frame.pointer.y = -((t.clientY / window.innerHeight) * 2 - 1)
    }
    // pointerout bubbles, so it fires on every descendant boundary crossing.
    // Only a null relatedTarget means the pointer actually left the document.
    const onLeave = (e) => {
      if (e.relatedTarget) return
      frame.pointer.x = 0
      frame.pointer.y = 0
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    window.addEventListener('pointerout', onLeave, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('pointerout', onLeave)
    }
  }, [])
}
