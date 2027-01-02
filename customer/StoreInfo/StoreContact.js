import StorefrontNav from '../StorefrontNav/StorefrontNav'
import { storeThemeStyle } from '../StorefrontTheme/StorefrontTheme'
import { getStoreProfile } from '../../backend/store/get-store-profile'
import './StoreInfo.css'

// Contact page of one store. Only filled fields are shown.
// Owner text is plain text, links are built from validated values.
export default async function StoreContact({ store }) {
  const profile = await getStoreProfile(store.id)

  const socials = []
  if (profile.facebookUrl) {
    socials.push({ label: 'Facebook', href: profile.facebookUrl })
  }
  if (profile.instagramUrl) {
    socials.push({ label: 'Instagram', href: profile.instagramUrl })
  }
  if (profile.tiktokUrl) {
    socials.push({ label: 'TikTok', href: profile.tiktokUrl })
  }
  if (profile.youtubeUrl) {
    socials.push({ label: 'YouTube', href: profile.youtubeUrl })
  }
  if (profile.xUrl) {
    socials.push({ label: 'X (Twitter)', href: profile.xUrl })
  }

  const hasAny = Boolean(
    profile.contactEmail ||
      profile.contactPhone ||
      profile.whatsappNumber ||
      profile.address ||
      socials.length
  )

  return (
    <main className="storefront" style={storeThemeStyle(store)}>
      <div className="storefront-shell">
        <StorefrontNav store={store} />

        <div className="sinfo-card">
          <h1 className="sinfo-title">Contact {store.name}</h1>

          {!hasAny ? (
            <p className="sinfo-empty">
              This store has not added contact details yet.
            </p>
          ) : (
            <div className="sinfo-contact">
              {profile.contactEmail ? (
                <div className="sinfo-row">
                  <span className="sinfo-label">Email</span>
                  <a className="sinfo-value-link" href={`mailto:${profile.contactEmail}`}>
                    {profile.contactEmail}
                  </a>
                </div>
              ) : null}

              {profile.contactPhone ? (
                <div className="sinfo-row">
                  <span className="sinfo-label">Phone</span>
                  <a className="sinfo-value-link" href={`tel:${profile.contactPhone}`}>
                    {profile.contactPhone}
                  </a>
                </div>
              ) : null}

              {profile.whatsappNumber ? (
                <div className="sinfo-row">
                  <span className="sinfo-label">WhatsApp</span>
                  <a
                    className="sinfo-whatsapp"
                    href={`https://wa.me/${profile.whatsappNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Chat on WhatsApp
                  </a>
                </div>
              ) : null}

              {profile.address ? (
                <div className="sinfo-row">
                  <span className="sinfo-label">Address</span>
                  <span className="sinfo-value">{profile.address}</span>
                </div>
              ) : null}

              {socials.length ? (
                <div className="sinfo-row">
                  <span className="sinfo-label">Social</span>
                  <span className="sinfo-socials">
                    {socials.map((social) => (
                      <a
                        className="sinfo-social"
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {social.label}
                      </a>
                    ))}
                  </span>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
