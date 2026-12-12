'use client'

import Link from 'next/link'
import { useCart } from './CartContext'

export default function CartLink({ storeSlug }) {
  const { count } = useCart()
  const base = `/store/${storeSlug}`

  return (
    <Link className="sf-nav-link sf-cart-link" href={`${base}/cart`}>
      Cart{count > 0 ? ` (${count})` : ''}
    </Link>
  )
}