// ── TextEffect — staggered per-char / per-word / per-line text entrance ──
// <TextEffect as='h1' per='word' preset='blur-slide' delay={0.2}>string</TextEffect>

import { motion, useReducedMotion } from 'motion/react'

const EASE = [0.22, 1, 0.36, 1]

const STAGGER = { char: 0.025, word: 0.07, line: 0.14 }

/* Soft entrances: shallow rise + light blur so nothing "pops". */
const PRESETS = {
  fade: {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.9, ease: EASE } },
  },
  blur: {
    hidden: { opacity: 0, filter: 'blur(8px)' },
    visible: { opacity: 1, filter: 'blur(0px)', transition: { duration: 1, ease: EASE } },
  },
  'blur-slide': {
    hidden: { opacity: 0, y: 18, filter: 'blur(8px)' },
    visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 1, ease: EASE } },
  },
  slide: {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
  },
}

const isSpace = (tok) => /^\s+$/.test(tok)

export function TextEffect({
  children,
  per = 'word',
  as = 'p',
  preset = 'fade',
  delay = 0,
  className,
  ...rest
}) {
  const reduced = useReducedMotion()
  const text = typeof children === 'string' ? children : String(children ?? '')
  const Tag = as

  // Reduced motion: static end-state, plain markup.
  if (reduced) {
    return (
      <Tag className={className} {...rest}>
        {text}
      </Tag>
    )
  }

  const MotionTag = motion[as]
  const segment = PRESETS[preset] ?? PRESETS.fade
  const container = {
    hidden: {},
    visible: {
      transition: {
        delayChildren: delay,
        staggerChildren: STAGGER[per] ?? STAGGER.word,
      },
    },
  }

  let body
  if (per === 'line') {
    body = text.split('\n').map((line, i) => (
      <motion.span key={i} variants={segment} style={{ display: 'block' }}>
        {line}
      </motion.span>
    ))
  } else if (per === 'char') {
    // Chars grouped per word so words never wrap mid-word.
    body = text.split(/(\s+)/).map((tok, i) =>
      isSpace(tok) ? (
        tok
      ) : (
        <span key={i} style={{ display: 'inline-block', whiteSpace: 'nowrap' }}>
          {Array.from(tok).map((ch, j) => (
            <motion.span key={j} variants={segment} style={{ display: 'inline-block' }}>
              {ch}
            </motion.span>
          ))}
        </span>
      ),
    )
  } else {
    body = text.split(/(\s+)/).map((tok, i) =>
      isSpace(tok) ? (
        tok
      ) : (
        <motion.span
          key={i}
          variants={segment}
          style={{ display: 'inline-block', whiteSpace: 'pre' }}
        >
          {tok}
        </motion.span>
      ),
    )
  }

  return (
    <MotionTag
      className={className}
      initial="hidden"
      animate="visible"
      variants={container}
      {...rest}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{body}</span>
    </MotionTag>
  )
}
