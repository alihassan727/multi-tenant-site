import Link from 'next/link'
import './StorefrontFooter.css'

// Full storefront footer: shown on every storefront page from the store layout.
// Only filled links are rendered. Owner text is plain text, never HTML.
export default function StorefrontFooter({ data }) {
  if (!data) return null

  const base = `/store/${data.slug}`
  const profile = data.profile || {}

  const socials = []
  if (profile.facebookUrl) {
    socials.push({ label: 'Facebook', mark: 'f', href: profile.facebookUrl, external: true })
  }
  if (profile.instagramUrl) {
    socials.push({ label: 'Instagram', mark: 'IG', href: profile.instagramUrl, external: true })
  }
  if (profile.tiktokUrl) {
    socials.push({ label: 'TikTok', mark: 'TT', href: profile.tiktokUrl, external: true })
  }
  if (profile.youtubeUrl) {
    socials.push({ label: 'YouTube', mark: 'YT', href: profile.youtubeUrl, external: true })
  }
  if (profile.xUrl) {
    socials.push({ label: 'X', mark: 'X', href: profile.xUrl, external: true })
  }
  if (profile.whatsappNumber) {
    socials.push({
      label: 'WhatsApp',
      mark: 'WA',
      href: `https://wa.me/${profile.whatsappNumber}`,
      external: true,
    })
  }

  const privacyHref = data.hasPrivacyPolicy
    ? `${base}/policies/privacy`
    : '/privacy'
  const termsHref = data.hasTermsPolicy ? `${base}/policies/terms` : '/terms'
  const year = new Date().getFullYear()

  const payments = []
  if (data.codEnabled) payments.push('Cash on delivery')
  if (data.safepayEnabled) payments.push('Safepay')

  return (
    <footer className="sff">
      <div className="sff-inner">
        <div className="sff-cols">
          <div className="sff-col">
            <p className="sff-heading">Shop</p>
            <Link className="sff-link" href={base}>Home</Link>
            <Link className="sff-link" href={`${base}/products`}>All Products</Link>
            {data.categories.map((category) => (
              <Link
                className="sff-link"
                key={category.id}
                href={`${base}/products?category=${category.id}`}
              >
                {category.name}
              </Link>
            ))}
            {data.sale ? (
              <Link className="sff-link" href={`${base}/sale/${data.sale.id}`}>
                Sale
              </Link>
            ) : null}
          </div>

          <div className="sff-col">
            <p className="sff-heading">Customer Service</p>
            <Link className="sff-link" href={`${base}/account`}>My Account</Link>
            <Link className="sff-link" href={`${base}/account/tracking`}>Track Order</Link>
            <Link className="sff-link" href={`${base}/account/tickets`}>Support Tickets</Link>
            <Link className="sff-link" href={`${base}/contact`}>Contact</Link>
          </div>

          <div className="sff-col">
            <p className="sff-heading">Policies</p>
            <Link className="sff-link" href={`${base}/policies/refund`}>Refund</Link>
            <Link className="sff-link" href={`${base}/policies/shipping`}>Shipping &amp; Delivery</Link>
            <Link className="sff-link" href={privacyHref}>Privacy</Link>
            <Link className="sff-link" href={termsHref}>Terms</Link>
          </div>

          <div className="sff-col">
            <p className="sff-heading">About</p>
            <Link className="sff-link" href={`${base}/about`}>About Us</Link>
            <Link className="sff-link" href={`${base}/contact`}>Contact</Link>
          </div>
        </div>

        {data.deliveryNote ? (
          <p className="sff-delivery-note">{data.deliveryNote}</p>
        ) : null}

        {socials.length ? (
          <div className="sff-socials">
            {socials.map((social) => (
              <a
                className="sff-social"
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                title={social.label}
              >
                {social.mark}
              </a>
            ))}
          </div>
        ) : null}

        <div className="sff-bottom">
          <p className="sff-copy">
            © {year} {data.name}
          </p>
          {payments.length ? (
            <p className="sff-payments">
              {payments.map((label) => (
                <span className="sff-payment" key={label}>{label}</span>
              ))}
            </p>
          ) : null}
        </div>
      </div>
    </footer>
  )
}
