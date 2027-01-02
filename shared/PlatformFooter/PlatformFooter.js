import Link from 'next/link'
import './PlatformFooter.css'

// Footer of the main platform site (home, login, signup, legal pages).
export default function PlatformFooter() {
  return (
    <footer className="pf">
      <div className="pf-inner">
        <p className="pf-text">One platform for your own online store.</p>
        <nav className="pf-links">
          <Link className="pf-link" href="/#how">How it works</Link>
          <Link className="pf-link" href="/privacy">Privacy</Link>
          <Link className="pf-link" href="/terms">Terms</Link>
          <Link className="pf-link" href="/contact">Contact</Link>
        </nav>
      </div>
    </footer>
  )
}
