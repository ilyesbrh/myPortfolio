// ── TextShimmer — gradient highlight sweeping through text, looping ──
// <TextShimmer as='span' duration={2.5}>string</TextShimmer>

import { motion, useReducedMotion } from 'motion/react'

export function TextShimmer({
  children,
  as = 'span',
  duration = 2.5,
  className,
  style,
  ...rest
}) {
  const reduced = useReducedMotion()
  const text = typeof children === 'string' ? children : String(children ?? '')

  // Reduced motion: static base color, no sweep.
  if (reduced) {
    const Tag = as
    return (
      <Tag className={className} style={{ color: 'var(--ink-mute)', ...style }} {...rest}>
        {text}
      </Tag>
    )
  }

  const MotionTag = motion[as]
  return (
    <MotionTag
      className={className}
      animate={{ backgroundPosition: ['100% center', '0% center'] }}
      transition={{ duration, ease: 'linear', repeat: Infinity }}
      style={{
        display: 'inline-block',
        backgroundImage:
          'linear-gradient(90deg, var(--ink-soft) 38%, var(--accent-a) 48%, var(--accent-b) 54%, var(--ink-soft) 64%)',
        backgroundSize: '250% 100%',
        backgroundRepeat: 'no-repeat',
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
        ...style,
      }}
      {...rest}
    >
      {text}
    </MotionTag>
  )
}
