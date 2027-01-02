'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from '../../backend/auth/sign-out'

// Left navigation of the admin panel. Same for every store.
const LINKS = [
  { href: '/dashboard', label: 'Overview' },
  { href: '/dashboard/analytics', label: 'Analytics' },
  { href: '/dashboard/customize', label: 'Home page' },
  { href: '/dashboard/sales', label: 'Sales' },
  { href: '/dashboard/products', label: 'Products' },
  { href: '/dashboard/categories', label: 'Categories' },
  { href: '/dashboard/filters', label: 'Filters' },
  { href: '/dashboard/ads', label: 'Advertisements' },
  { href: '/dashboard/inventory', label: 'Inventory' },
  { href: '/dashboard/orders', label: 'Orders' },
  { href: '/dashboard/payments', label: 'Payments' },
  { href: '/dashboard/delivery', label: 'Delivery' },
  { href: '/dashboard/info', label: 'Store info' },
  { href: '/dashboard/policies', label: 'Policies' },
  { href: '/dashboard/settings', label: 'Store settings' },
]

export default function Sidebar({ storeName, storeAddress, storeHref, email }) {
  const pathname = usePathname()

  function isActive(href) {
    if (href === '/dashboard') return pathname === '/dashboard'
    return pathname.startsWith(href)
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-store">
        <p className="sidebar-store-name">{storeName}</p>
        <p className="sidebar-store-address">{storeAddress}</p>
      </div>

      <nav className="sidebar-nav">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            className={`sidebar-link ${isActive(link.href) ? 'is-active' : ''}`}
            href={link.href}
            prefetch={false}
          >
            {link.label}
          </Link>
        ))}

        <Link
          className="sidebar-link"
          href={storeHref}
          target="_blank"
          prefetch={false}
        >
          View storefront
          <span aria-hidden="true">↗</span>
        </Link>
      </nav>

      <div className="sidebar-foot">
        <p className="sidebar-email">{email}</p>
        <form action={signOut}>
          <button className="sidebar-logout" type="submit">
            Log out
          </button>
        </form>
      </div>
    </aside>
  )
}
