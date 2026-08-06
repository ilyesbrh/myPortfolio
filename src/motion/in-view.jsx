// ── InView — viewport-triggered fade + 24px rise, fires once ──
// <InView delay={0.1}>…children…</InView>

import { motion, useReducedMotion } from 'motion/react'

const EASE = [0.22, 1, 0.36, 1]

export function InView({
  children,
  delay = 0,
  className,
  as = 'div',
  y = 24,
  once = true,
  ...rest
}) {
  const reduced = useReducedMotion()

  if (reduced) {
    const Tag = as
    return (
      <Tag className={className} {...rest}>
        {children}
      </Tag>
    )
  }

  const MotionTag = motion[as]
  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.9, delay, ease: EASE }}
      {...rest}
    >
      {children}
    </MotionTag>
  )
}
