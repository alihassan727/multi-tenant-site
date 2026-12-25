'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)

function storageKey(slug) {
  return `cart:${slug}`
}

function readCart(slug) {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(storageKey(slug))
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeCart(slug, items) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(storageKey(slug), JSON.stringify(items))
  } catch {
    // Ignore storage errors.
  }
}

// A cart item: { key, productId, name, price, imageUrl, quantity, options: { [name]: value } }
export function CartProvider({ storeSlug, children }) {
  const [items, setItems] = useState([])

  useEffect(() => {
    setItems(readCart(storeSlug))
  }, [storeSlug])

  useEffect(() => {
    writeCart(storeSlug, items)
  }, [storeSlug, items])

  const addItem = useCallback((item) => {
    setItems((prev) => {
      const key = item.key
      const existing = prev.find((entry) => entry.key === key)
      if (existing) {
        return prev.map((entry) =>
          entry.key === key
            ? { ...entry, quantity: entry.quantity + item.quantity }
            : entry
        )
      }
      return [...prev, item]
    })
  }, [])

  const updateQuantity = useCallback((key, quantity) => {
    const next = Number(quantity)
    if (!Number.isInteger(next) || next < 1) return
    setItems((prev) =>
      prev.map((entry) =>
        entry.key === key ? { ...entry, quantity: next } : entry
      )
    )
  }, [])

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((entry) => entry.key !== key))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const count = useMemo(
    () => items.reduce((sum, entry) => sum + entry.quantity, 0),
    [items]
  )

  const total = useMemo(
    () => items.reduce((sum, entry) => sum + entry.price * entry.quantity, 0),
    [items]
  )

  const value = useMemo(
    () => ({ items, addItem, updateQuantity, removeItem, clear, count, total }),
    [items, addItem, updateQuantity, removeItem, clear, count, total]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}