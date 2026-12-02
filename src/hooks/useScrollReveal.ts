import type { RefObject } from 'react'
import { CLEAR_ENTRANCE, MOTION_OK, ScrollTrigger, gsap, useGSAP } from '../lib/gsap'

/**
 * Reveals every `[data-reveal]` element inside a scroll container as it enters view, in batches with a
 * stagger. Visitors who prefer reduced motion see everything immediately. Pass the element that actually
 * scrolls (the exhibition pages scroll an inner container, not the window).
 */
export function useScrollReveal(scrollerRef: RefObject<HTMLElement>, selector = '[data-reveal]') {
  useGSAP(
    () => {
      const scroller = scrollerRef.current
      if (!scroller) return undefined

      const mm = gsap.matchMedia()
      mm.add(MOTION_OK, () => {
        const items = Array.from(scroller.querySelectorAll<HTMLElement>(selector))
        if (!items.length) return

        gsap.set(items, { autoAlpha: 0, y: 56, transition: 'none' })

        const reveal = (batch: Element[]) =>
          gsap.to(batch, {
            autoAlpha: 1,
            y: 0,
            duration: 1.1,
            ease: 'power3.out',
            stagger: 0.08,
            overwrite: true,
            clearProps: CLEAR_ENTRANCE,
          })

        ScrollTrigger.batch(items, {
          scroller,
          start: 'top 90%',
          once: true,
          interval: 0.1,
          batchMax: 6,
          onEnter: reveal,
          // A fast fling can jump past an item entirely; reveal it anyway.
          onLeave: reveal,
        })
      })

      // Lazy images and video metadata can change heights; re-measure trigger positions after they load.
      let timer = 0
      const scheduleRefresh = () => {
        window.clearTimeout(timer)
        timer = window.setTimeout(() => ScrollTrigger.refresh(), 160)
      }
      scroller.addEventListener('load', scheduleRefresh, true)
      scroller.addEventListener('loadedmetadata', scheduleRefresh, true)

      return () => {
        window.clearTimeout(timer)
        scroller.removeEventListener('load', scheduleRefresh, true)
        scroller.removeEventListener('loadedmetadata', scheduleRefresh, true)
      }
    },
    { scope: scrollerRef },
  )
}
