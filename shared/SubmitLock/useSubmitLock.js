'use client'

import { useEffect, useRef } from 'react'

// Stops a form from running twice.
// A fast double click, or Enter pressed again, is ignored while the first
// save is still running. `saving` state is not enough on its own because
// React updates it a moment later.
export function useFormLock() {
  const lock = useRef(false)

  // After a success the browser may keep this page in memory (bfcache).
  // When the user comes back with the Back button, open the lock again.
  useEffect(() => {
    function onPageShow(event) {
      if (event.persisted) lock.current = false
    }

    window.addEventListener('pageshow', onPageShow)
    return () => window.removeEventListener('pageshow', onPageShow)
  }, [])

  return {
    // Returns false when a save is already running.
    tryLock() {
      if (lock.current) return false
      lock.current = true
      return true
    },
    // Call this when the user may try again (an error, or a saved form).
    release() {
      lock.current = false
    },
  }
}
