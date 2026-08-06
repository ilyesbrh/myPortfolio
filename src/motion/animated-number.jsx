// ── AnimatedNumber — springs from 0 to value the first time it enters view ──
// <AnimatedNumber value={40} suffix='+'/>

import { useEffect, useRef } from 'react'
import {
  motion,
  useInView,
  useSpring,
  useTransform,
  useReducedMotion,
} from 'motion/react'

const DEFAULT_SPRING = { stiffness: 60, damping: 18, mass: 0.8 }

export function AnimatedNumber({
  value,
  suffix = '',
  className,
  style,
  springOptions = DEFAULT_SPRING,
  ...rest
}) {
  const reduced = useReducedMotion()
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })

  const spring = useSpring(0, springOptions)
  const display = useTransform(spring, (v) => Math.round(v))

  useEffect(() => {
    if (inView) spring.set(value)
  }, [inView, value, spring])

  const numericStyle = { fontVariantNumeric: 'tabular-nums', ...style }

  // Reduced motion: render the final value immediately.
  if (reduced) {
    return (
      <span className={className} style={numericStyle} {...rest}>
        {value}
        {suffix}
      </span>
    )
  }

  return (
    <span ref={ref} className={className} style={numericStyle} {...rest}>
      <motion.span>{display}</motion.span>
      {suffix}
    </span>
  )
}
