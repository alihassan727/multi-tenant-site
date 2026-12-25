// Loading skeletons for the customer storefront.
// Each block has the same size as the real card, so the page does not
// jump when the data arrives. The whole block fades in.
import './StorefrontSkeleton.css'

function Bar({ width = '100%', height = 12, style }) {
  return (
    <span
      className="sf-skel-bar"
      style={{ width, height, ...style }}
      aria-hidden="true"
    />
  )
}

function NavSkeleton() {
  return (
    <div className="sf-skel-nav" aria-hidden="true">
      <Bar width={132} height={22} />
      <div className="sf-skel-nav-links">
        <Bar width={48} height={13} />
        <Bar width={58} height={13} />
        <Bar width={44} height={13} />
        <Bar width={34} height={34} style={{ borderRadius: 999 }} />
        <Bar width={46} height={13} />
      </div>
    </div>
  )
}

function ProductCardSkeleton() {
  return (
    <div className="sf-skel-card" aria-hidden="true">
      <span className="sf-skel-block sf-skel-photo" />
      <div className="sf-skel-card-body">
        <Bar width="72%" height={18} />
        <Bar width="42%" height={17} />
      </div>
    </div>
  )
}

function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="sf-skel-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, index) => (
        <ProductCardSkeleton key={index} />
      ))}
    </div>
  )
}

function SectionHeadSkeleton() {
  return (
    <div className="sf-skel-head" aria-hidden="true">
      <Bar width={130} height={13} />
      <Bar width={54} height={13} />
    </div>
  )
}

// Home page: top bar, big hero, product grid.
export function StoreHomeSkeleton() {
  return (
    <main className="storefront sf-skel" aria-hidden="true">
      <NavSkeleton />

      <div className="sf-skel-hero">
        <div className="sf-skel-hero-inner">
          <Bar width={96} height={11} />
          <Bar width="46%" height={58} />
          <Bar width="32%" height={16} />
          <Bar width={128} height={44} style={{ borderRadius: 999 }} />
        </div>
      </div>

      <div className="sf-skel-section">
        <SectionHeadSkeleton />
        <ProductGridSkeleton count={8} />
      </div>
    </main>
  )
}

// Products list: top bar, chips, grid.
export function ProductsSkeleton() {
  return (
    <main className="storefront sf-skel" aria-hidden="true">
      <NavSkeleton />

      <div className="sf-skel-section is-top">
        <SectionHeadSkeleton />
        <div className="sf-skel-chips" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((key) => (
            <Bar key={key} width={72} height={30} style={{ borderRadius: 999 }} />
          ))}
        </div>
        <ProductGridSkeleton count={8} />
      </div>
    </main>
  )
}

// One sale: top bar, offer banner, product grid.
export function SaleSkeleton() {
  return (
    <main className="storefront sf-skel" aria-hidden="true">
      <NavSkeleton />

      <div className="sf-skel-offer">
        <div className="sf-skel-offer-inner">
          <Bar width={90} height={11} />
          <Bar width="52%" height={52} />
          <Bar width="38%" height={15} />
          <Bar width={140} height={28} style={{ borderRadius: 4 }} />
        </div>
      </div>

      <div className="sf-skel-section">
        <SectionHeadSkeleton />
        <ProductGridSkeleton count={8} />
      </div>
    </main>
  )
}

// Product detail: top bar, gallery box and buy panel.
export function ProductSkeleton() {
  return (
    <main className="storefront sf-skel" aria-hidden="true">
      <NavSkeleton />

      <div className="sfp-wrap sf-skel-product">
        <Bar width={220} height={12} />

        <div className="sf-skel-product-card">
          <div className="sf-skel-gallery">
            <span className="sf-skel-block sf-skel-stage" />
            <div className="sf-skel-thumbs">
              {[0, 1, 2, 3].map((key) => (
                <Bar
                  key={key}
                  width={66}
                  height={80}
                  style={{ borderRadius: 8 }}
                />
              ))}
            </div>
          </div>
          <div className="sf-skel-info">
            <Bar width={84} height={11} />
            <Bar width="80%" height={38} />
            <Bar width={92} height={24} style={{ borderRadius: 999 }} />
            <Bar width="100%" height={1} style={{ marginTop: 12 }} />
            <Bar width={110} height={22} />
            <Bar width="70%" height={40} />
            <Bar width="100%" height={46} style={{ borderRadius: 999 }} />
          </div>
        </div>
      </div>
    </main>
  )
}

// Cart: top bar, item rows, total and checkout button.
export function CartSkeleton() {
  return (
    <main className="storefront sf-skel" aria-hidden="true">
      <NavSkeleton />

      <div className="storefront-shell">
        <div className="cart-card sf-skel-card-pad">
          <Bar width={150} height={26} />
          <div className="sf-skel-rows">
            {[0, 1, 2].map((key) => (
              <div className="sf-skel-row" key={key}>
                <Bar width={64} height={64} style={{ borderRadius: 10 }} />
                <div className="sf-skel-row-body">
                  <Bar width="46%" height={14} />
                  <Bar width="30%" height={12} />
                </div>
                <Bar width={56} height={30} />
              </div>
            ))}
          </div>
          <div className="sf-skel-between">
            <Bar width={60} height={20} />
            <Bar width={90} height={20} />
          </div>
          <Bar width="100%" height={46} style={{ borderRadius: 999 }} />
        </div>
      </div>
    </main>
  )
}

// Login, signup, verify and checkout: top bar and one form card.
export function FormCardSkeleton({ fields = 3, cardClass = 'checkout-card' }) {
  return (
    <main className="storefront sf-skel" aria-hidden="true">
      <NavSkeleton />

      <div className="storefront-shell">
        <div className={`${cardClass} sf-skel-card-pad`}>
          <Bar width="48%" height={26} />
          <Bar width="70%" height={14} style={{ marginBottom: 22 }} />

          {Array.from({ length: fields }).map((_, index) => (
            <div className="sf-skel-field" key={index}>
              <Bar width={94} height={13} />
              <Bar width="100%" height={44} />
            </div>
          ))}

          <Bar width="100%" height={46} style={{ borderRadius: 999 }} />
        </div>
      </div>
    </main>
  )
}

// Order page: top bar and order card with table rows.
export function OrderSkeleton() {
  return (
    <main className="storefront sf-skel" aria-hidden="true">
      <NavSkeleton />

      <div className="storefront-shell">
        <div className="sfo-card sf-skel-card-pad">
          <Bar width={170} height={28} />
          <Bar width={150} height={13} />
          <Bar width={84} height={24} style={{ borderRadius: 999 }} />
          <Bar width="100%" height={62} style={{ marginTop: 16 }} />

          <div className="sf-skel-rows">
            {[0, 1, 2].map((key) => (
              <div className="sf-skel-table-row" key={key}>
                <Bar width="42%" height={14} />
                <Bar width="12%" height={14} />
                <Bar width="20%" height={14} />
              </div>
            ))}
          </div>

          <div className="sf-skel-between">
            <Bar width={56} height={20} />
            <Bar width={86} height={20} />
          </div>

          <Bar width="100%" height={12} />
          <Bar width="75%" height={12} />
        </div>
      </div>
    </main>
  )
}

// Account pages sit inside the account layout, so they add no top bar.
export function AccountSkeleton() {
  return (
    <div className="sf-skel sf-skel-account" aria-hidden="true">
      <div className="cdash-card">
        <Bar width={180} height={24} />
        <Bar width={220} height={13} style={{ marginTop: 10 }} />
        <Bar width="100%" height={1} style={{ margin: '18px 0' }} />
        <Bar width="55%" height={14} />
        <Bar width="45%" height={14} style={{ marginTop: 12 }} />
      </div>

      <div className="cdash-stats">
        {[0, 1, 2, 3].map((key) => (
          <div className="cdash-stat" key={key}>
            <Bar width={44} height={24} />
            <Bar width={70} height={12} style={{ marginTop: 6 }} />
          </div>
        ))}
      </div>

      <div className="cdash-card">
        <Bar width={140} height={18} style={{ marginBottom: 16 }} />
        {[0, 1, 2].map((key) => (
          <div className="sf-skel-row" key={key}>
            <Bar width="34%" height={14} />
            <Bar width={78} height={22} style={{ borderRadius: 999 }} />
            <Bar width={64} height={14} />
          </div>
        ))}
      </div>
    </div>
  )
}
