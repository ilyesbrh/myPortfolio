// ── Tilt — springy pointer-tracking 3D tilt. Disabled for touch / reduced motion ──
// <Tilt rotationFactor={6} className=…>…</Tilt>

import { useState } from 'react'
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'motion/react'

// Critically-damped feel: tracks the pointer without visible wobble.
const DEFAULT_SPRING = { stiffness: 140, damping: 22, mass: 0.5 }

const canHover = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches

export function Tilt({
  children,
  className,
  style,
  rotationFactor = 8,
  springOptions = DEFAULT_SPRING,
  ...rest
}) {
  const reduced = useReducedMotion()
  const [hoverable] = useState(canHover)

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const xs = useSpring(x, springOptions)
  const ys = useSpring(y, springOptions)
  const rotateX = useTransform(ys, [-0.5, 0.5], [rotationFactor, -rotationFactor])
  const rotateY = useTransform(xs, [-0.5, 0.5], [-rotationFactor, rotationFactor])

  if (reduced || !hoverable) {
    return (
      <div className={className} style={style} {...rest}>
        {children}
      </div>
    )
  }

  const handleMove = (e) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
    const rect = e.currentTarget.getBoundingClientRect()
    x.set((e.clientX - rect.left) / rect.width - 0.5)
    y.set((e.clientY - rect.top) / rect.height - 0.5)
  }

  const handleLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      className={className}
      style={{
        ...style,
        rotateX,
        rotateY,
        transformStyle: 'preserve-3d',
        transformPerspective: 900,
      }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
