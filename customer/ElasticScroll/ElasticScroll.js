'use client'

import { useEffect, useRef } from 'react'
import './ElasticScroll.css'

const MAX_PULL = 38
const PULL_FACTOR = 0.22
const SETTLE_DELAY = 160

// Elastic overscroll for the customer storefront.
// At the very top or bottom, the page stretches a little with the wheel
// and springs back when the wheel stops. Scroll boxes inside the page
// (for example a long text area) keep their normal scroll.
export default function ElasticScroll({ children }) {
  const ref = useRef(null)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let pull = 0
    let velocity = 0
    let target = 0
    let frame = 0
    let timer = 0

    function draw() {
      element.style.transform = pull
        ? `translate3d(0, ${pull.toFixed(2)}px, 0)`
        : ''
    }

    // Small spring: moves toward the target, then settles softly at zero.
    function tick() {
      velocity = (velocity + (target - pull) * 0.14) * 0.72
      pull += velocity

      if (Math.abs(target - pull) < 0.05 && Math.abs(velocity) < 0.05) {
        pull = target
        velocity = 0
        draw()
        frame = 0
        return
      }

      draw()
      frame = requestAnimationFrame(tick)
    }

    function start() {
      if (!frame) frame = requestAnimationFrame(tick)
    }

    function release() {
      window.clearTimeout(timer)
      if (target === 0) return
      target = 0
      start()
    }

    // True when the wheel is inside a box that has its own scroll bar.
    function insideScroller(node) {
      let el = node instanceof Element ? node : node?.parentElement

      while (el && el !== document.body && el !== document.documentElement) {
        if (el.scrollHeight > el.clientHeight + 1) {
          const overflowY = getComputedStyle(el).overflowY
          if (overflowY === 'auto' || overflowY === 'scroll') return true
        }
        el = el.parentElement
      }

      return false
    }

    function onWheel(event) {
      if (event.ctrlKey || event.metaKey || insideScroller(event.target)) return

      const doc = document.documentElement
      const atTop = window.scrollY <= 0
      const atBottom =
        window.scrollY >= doc.scrollHeight - window.innerHeight - 1

      // Wheel up at the top pulls the page down. Wheel down at the bottom
      // pulls it up. Both show a little empty space at that edge.
      const pullDown = atTop && event.deltaY < 0
      const pullUp = atBottom && event.deltaY > 0

      if (!pullDown && !pullUp) {
        release()
        return
      }

      event.preventDefault()

      const direction = pullDown ? 1 : -1
      // More pull is harder as it gets near the limit: a rubber band feel.
      const room = 1 - Math.min(Math.abs(target), MAX_PULL) / MAX_PULL
      const next =
        target + direction * Math.abs(event.deltaY) * PULL_FACTOR * room
      target = Math.max(-MAX_PULL, Math.min(MAX_PULL, next))
      start()

      // When the wheel stops, the page springs back to its place.
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        target = 0
        start()
      }, SETTLE_DELAY)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('scroll', release, { passive: true })
    window.addEventListener('resize', release)

    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', release)
      window.removeEventListener('resize', release)
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
      element.style.transform = ''
    }
  }, [])

  return (
    <div className="sf-elastic" ref={ref}>
      {children}
    </div>
  )
}
