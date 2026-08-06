// ── Spotlight — soft radial glow that follows the cursor inside its parent ──
// <Spotlight size={220} className=…/> — place inside a (relative) card; the
// parent should usually clip it with overflow: hidden.

import { useEffect, useRef, useState } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from 'motion/react'

const DEFAULT_SPRING = { stiffness: 140, damping: 18, mass: 0.3 }

const canHover = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches

export function Spotlight({
  size = 220,
  className,
  style,
  springOptions = DEFAULT_SPRING,
  ...rest
}) {
  const reduced = useReducedMotion()
  const [hoverable] = useState(canHover)
  const [visible, setVisible] = useState(false)
  const ref = useRef(null)

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const xs = useSpring(x, springOptions)
  const ys = useSpring(y, springOptions)

  const active = !reduced && hoverable

  useEffect(() => {
    if (!active) return undefined
    const parent = ref.current?.parentElement
    if (!parent) return undefined

    if (getComputedStyle(parent).position === 'static') {
      parent.style.position = 'relative'
    }

    const toLocal = (e) => {
      const rect = parent.getBoundingClientRect()
      return [e.clientX - rect.left - size / 2, e.clientY - rect.top - size / 2]
    }
    const handleEnter = (e) => {
      const [px, py] = toLocal(e)
      x.jump(px)
      y.jump(py)
      xs.jump(px)
      ys.jump(py)
      setVisible(true)
    }
    const handleMove = (e) => {
      const [px, py] = toLocal(e)
      x.set(px)
      y.set(py)
    }
    const handleLeave = () => setVisible(false)

    parent.addEventListener('pointerenter', handleEnter)
    parent.addEventListener('pointermove', handleMove)
    parent.addEventListener('pointerleave', handleLeave)
    return () => {
      parent.removeEventListener('pointerenter', handleEnter)
      parent.removeEventListener('pointermove', handleMove)
      parent.removeEventListener('pointerleave', handleLeave)
    }
  }, [active, size, x, y, xs, ys])

  // Reduced motion / touch: the glow's resting state is invisible.
  if (!active) return null

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0 }}
      transition={{ duration: 0.55, ease: 'easeOut' }}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: size,
        height: size,
        borderRadius: '50%',
        pointerEvents: 'none',
        background:
          'radial-gradient(circle at center, rgba(255, 255, 255, 0.55) 0%, rgba(255, 255, 255, 0.2) 45%, rgba(255, 255, 255, 0) 70%)',
        filter: 'blur(32px)',
        ...style,
        x: xs,
        y: ys,
      }}
      {...rest}
    />
  )
}
