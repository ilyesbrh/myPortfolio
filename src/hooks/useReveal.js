import { useEffect } from 'react'

// One shared IntersectionObserver that flips `.is-visible` on every
// [data-reveal] element as it enters the viewport. Stagger children by
// setting style={{ '--reveal-delay': '0.1s' }} on the element.
// `key` re-runs the scan when a route swap mounts a fresh set of nodes.
export function useReveal(key) {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll('[data-reveal]'))
    if (!nodes.length) return

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            io.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    )

    nodes.forEach((n) => io.observe(n))
    return () => io.disconnect()
  }, [key])
}
