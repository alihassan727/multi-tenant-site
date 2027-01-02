import Link from 'next/link'
import StorefrontNav from '../StorefrontNav/StorefrontNav'
import { storeThemeStyle } from '../StorefrontTheme/StorefrontTheme'
import { getStoreProfile } from '../../backend/store/get-store-profile'
import './StoreInfo.css'

// About Us page of one store. Owner text is shown as plain text only.
export default async function StoreAbout({ store }) {
  const profile = await getStoreProfile(store.id)
  const base = `/store/${store.slug}`
  const text = profile.aboutText || store.description || ''

  return (
    <main className="storefront" style={storeThemeStyle(store)}>
      <div className="storefront-shell">
        <StorefrontNav store={store} />

        <div className="sinfo-card">
          <h1 className="sinfo-title">About {store.name}</h1>

          {text ? (
            <p className="sinfo-text">{text}</p>
          ) : (
            <p className="sinfo-empty">
              This store has not added an about page yet.
            </p>
          )}

          <div className="sinfo-links">
            <Link className="sinfo-link" href={`${base}/contact`}>Contact us →</Link>
            <Link className="sinfo-link" href={base}>← Back to store</Link>
          </div>
        </div>
      </div>
    </main>
  )
}
