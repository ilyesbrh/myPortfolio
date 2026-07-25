import { useEffect, useRef } from 'react'

/**
 * IntersectionObserver-driven reveal. Deliberately not GSAP: this runs on every
 * text block on the page, and a class toggle + CSS transition is an order of
 * magnitude cheaper than a tween instance per element.
 */
export function Reveal({
  as: Tag = 'div',
  children,
  delay = 0,
  y = 26,
  once = true,
  amount = 0.2,
  className = '',
  ...rest
}) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (!('IntersectionObserver' in window)) {
      el.classList.add('is-in')
      return
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('is-in')
          if (once) io.unobserve(el)
        } else if (!once) {
          el.classList.remove('is-in')
        }
      },
      { threshold: amount, rootMargin: '0px 0px -8% 0px' }
    )

    io.observe(el)
    return () => io.disconnect()
  }, [once, amount])

  return (
    <Tag
      ref={ref}
      className={`reveal ${className}`}
      style={{ '--reveal-delay': `${delay}ms`, '--reveal-y': `${y}px` }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** Splits text into per-character spans that rise in on a stagger. */
export function SplitLine({ text, as: Tag = 'span', delay = 0, stagger = 22, className = '' }) {
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.classList.add('is-in')
          io.unobserve(el)
        }
      },
      { threshold: 0.15 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const words = String(text).split(' ')
  let charIndex = 0

  // The visible glyphs are decorative; a real text node carries the accessible
  // name. (aria-label on a generic span is ignored, which would leave the h1
  // announcing nothing.)
  return (
    <Tag ref={ref} className={`split ${className}`}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) => (
          <span className="split__word" key={w}>
            {Array.from(word).map((ch, c) => {
              const i = charIndex++
              return (
                <span
                  className="split__char"
                  key={c}
                  style={{ '--char-delay': `${delay + i * stagger}ms` }}
                >
                  {ch}
                </span>
              )
            })}
            {w < words.length - 1 ? <span className="split__space">&nbsp;</span> : null}
          </span>
        ))}
      </span>
    </Tag>
  )
}
