import Link from 'next/link'
import '../../Component-CSS/SiteNav.css'

// Flat top bar. Links on the left, one button on the right.
// `right` is the button; `signedIn` swaps the left links.
export default function SiteNav({ signedIn = false, right = null }) {
  return (
    <header className="site-nav">
      <nav className="site-nav-links">
        {signedIn ? (
          <Link className="site-nav-link" href="/dashboard">
            Dashboard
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
        {right || (
          <Link className="site-nav-cta" href="/signup">
            Get started
          </Link>
        )}
      </div>
    </header>
  )
}
