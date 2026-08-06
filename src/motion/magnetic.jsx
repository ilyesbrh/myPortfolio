// ── Magnetic — element leans toward the cursor while hovered, springs back ──
// <Magnetic intensity={0.35}>…</Magnetic>

import { useState } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from 'motion/react'

// Gentle pull, no oscillation on release.
const DEFAULT_SPRING = { stiffness: 150, damping: 19, mass: 0.35 }

const canHover = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches

export function Magnetic({
  children,
  intensity = 0.35,
  className,
  style,
  springOptions = DEFAULT_SPRING,
  ...rest
}) {
  const reduced = useReducedMotion()
  const [hoverable] = useState(canHover)

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const xs = useSpring(x, springOptions)
  const ys = useSpring(y, springOptions)

  if (reduced || !hoverable) {
    return (
      <div className={className} style={{ display: 'inline-block', ...style }} {...rest}>
        {children}
      </div>
    )
  }

  const handleMove = (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
    const rect = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - (rect.left + rect.width / 2)) * intensity)
    y.set((e.clientY - (rect.top + rect.height / 2)) * intensity)
  }

  const handleLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      className={className}
      style={{ display: 'inline-block', ...style, x: xs, y: ys }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
