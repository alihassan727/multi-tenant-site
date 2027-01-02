import { notFound, redirect } from 'next/navigation'
import StorefrontNav from '../StorefrontNav/StorefrontNav'
import { storeThemeStyle } from '../StorefrontTheme/StorefrontTheme'
import { getStorePolicies } from '../../backend/store/get-store-policies'
import {
  POLICY_TYPES,
  POLICY_LABELS,
  POLICY_FIELDS,
  defaultPolicyFor,
} from '../../shared/Policies/policy-defaults'
import './StoreInfo.css'

// Policy page of one store. type: refund | shipping | privacy | terms.
// Owner text is shown as plain text with line breaks, never as HTML.
export default async function StorePolicy({ store, type }) {
  if (!POLICY_TYPES.includes(type)) notFound()

  const policies = await getStorePolicies(store.id)
  const ownText = policies[POLICY_FIELDS[type]] || ''

  // Empty privacy or terms fall back to the platform pages.
  if (!ownText && type === 'privacy') redirect('/privacy')
  if (!ownText && type === 'terms') redirect('/terms')

  const text = ownText || defaultPolicyFor(type)
  if (!text) notFound()

  const base = `/store/${store.slug}`

  return (
    <main className="storefront" style={storeThemeStyle(store)}>
      <div className="storefront-shell">
        <StorefrontNav store={store} />

        <div className="sinfo-card">
          <h1 className="sinfo-title">{POLICY_LABELS[type]}</h1>
          <p className="sinfo-policy-text">{text}</p>
          <div className="sinfo-links">
            <a className="sinfo-link" href={base}>← Back to store</a>
          </div>
        </div>
      </div>
    </main>
  )
}
