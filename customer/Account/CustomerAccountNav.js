'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Side menu of the customer account dashboard.
// The current page gets a highlighted style.
export default function CustomerAccountNav({ storeSlug }) {
  const pathname = usePathname()
  const base = `/store/${storeSlug}/account`

  const links = [
    { href: base, label: 'Overview' },
    { href: `${base}/orders`, label: 'Orders' },
    { href: `${base}/tracking`, label: 'Order tracking' },
    { href: `${base}/reviews`, label: 'Reviews' },
    { href: `${base}/tickets`, label: 'Support tickets' },
  ]

  return (
    <nav className="cdash-nav">
      {links.map((link) => {
        const active =
          link.href === base ? pathname === base : pathname.startsWith(link.href)
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`cdash-nav-link${active ? ' is-active' : ''}`}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
