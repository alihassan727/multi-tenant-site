'use client'

import { useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import './ThemeToggle.css'

const STORAGE_KEY = 'sf-theme'

// Day/night switch for the customer storefront.
// Light is the default. On click, the new theme grows out of the button
// like ink (a circle animation), then the choice is saved for next visits.
export default function ThemeToggle() {
  const [theme, setTheme] = useState('light')

  useEffect(() => {
    // The layout script sets this before paint, so it matches the page.
    const saved =
      document.documentElement.dataset.storefrontTheme === 'dark'
        ? 'dark'
        : 'light'
    setTheme(saved)
  }, [])

  function applyTheme(next) {
    document.documentElement.dataset.storefrontTheme = next
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // Private mode can block storage. The switch still works on this page.
    }
    setTheme(next)
  }

  function handleClick(event) {
    const next = theme === 'dark' ? 'light' : 'dark'
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    // Old browsers or reduced motion: switch at once, no animation.
    if (!document.startViewTransition || reduce) {
      applyTheme(next)
      return
    }

    // Start the circle at the middle of this button.
    const rect = event.currentTarget.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    // Big enough to cover the farthest corner of the screen.
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    )

    const transition = document.startViewTransition(() => {
      flushSync(() => applyTheme(next))
    })

    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 620,
          easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      )
    })
  }

  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      className="sf-theme-toggle"
      onClick={handleClick}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      title={isDark ? 'Light mode' : 'Dark mode'}
    >
      {isDark ? (
        // Sun: shown in dark mode to switch back to light.
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        // Moon: shown in light mode to switch to dark.
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </svg>
      )}
    </button>
  )
}
