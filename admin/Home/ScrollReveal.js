'use client'

import { useEffect } from 'react'

// Finds every element marked with data-reveal and shows it with a fade-up
// when it enters the screen. Runs once per page load.
export default function ScrollReveal() {
  useEffect(() => {
    const items = document.querySelectorAll('[data-reveal]')

    // Old browser or reduced motion: show everything at once.
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!('IntersectionObserver' in window) || reduced) {
      items.forEach((item) => item.classList.add('is-shown'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-shown')
          // Show once, then stop watching it.
          observer.unobserve(entry.target)
        })
      },
      // Start a little before the element reaches the bottom of the screen.
      { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
    )

    items.forEach((item) => observer.observe(item))

    return () => observer.disconnect()
  }, [])

  return null
}
