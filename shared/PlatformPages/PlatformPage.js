import SiteNav from '../SiteNav/SiteNav'
import PlatformFooter from '../PlatformFooter/PlatformFooter'
import '../DarkPage.css'
import './PlatformPages.css'

// Simple shell for the public platform pages: top bar, readable article, footer.
export default function PlatformPage({ children }) {
  return (
    <main className="dark-shell platform-page">
      <SiteNav />
      <article className="platform-article">{children}</article>
      <PlatformFooter />
    </main>
  )
}
