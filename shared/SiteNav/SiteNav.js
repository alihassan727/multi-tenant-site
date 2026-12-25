import Link from 'next/link'
import './SiteNav.css'

// Flat top bar. Links on the left, one button on the right.
// One account works for both roles, so a logged-in user sees:
// - "Dashboard" when they own a store.
// - "Home" when they only shop (no store yet).
// `right` is the button; `signedIn` and `hasStore` pick the left links.
export default function SiteNav({ signedIn = false, hasStore = false, right = null }) {
  return (
    <header className="site-nav">
      <nav className="site-nav-links">
        {signedIn && hasStore ? (
          <Link className="site-nav-link" href="/dashboard">
            Dashboard
          </Link>
        ) : signedIn ? (
          <Link className="site-nav-link" href="/">
            Home
          </Link>
        ) : (
          <>
            <Link className="site-nav-link" href="/login">
              Login
            </Link>
            <Link className="site-nav-link" href="/#how">
              How it works
            </Link>
          </>
        )}
      </nav>

      <div className="site-nav-actions">
        {right ||
          (signedIn ? null : (
            <Link className="site-nav-cta" href="/signup">
              Get started
            </Link>
          ))}
      </div>
    </header>
  )
}
