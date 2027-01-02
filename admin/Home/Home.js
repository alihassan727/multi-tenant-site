import Link from 'next/link'
import './Home.css'
import '../../shared/DarkPage.css'
import '../../shared/StoreLogo/StoreLogo.css'
import { getCurrentUser } from '../../backend/auth/get-current-user'
import { prisma } from '../../backend/prisma'
import StoreLogo from '../../shared/StoreLogo/StoreLogo'
import SiteNav from '../../shared/SiteNav/SiteNav'
import PlatformFooter from '../../shared/PlatformFooter/PlatformFooter'
import ScrollReveal from './ScrollReveal'

export default async function HomePage() {
  const user = await getCurrentUser()

  // Logged-in users see their own store only.
  let store = null
  if (user) {
    store = await prisma.store.findUnique({ where: { ownerId: user.id } })
  }

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || ''

  const navButton = !user ? (
    <Link className="site-nav-cta" href="/signup">
      Get started
    </Link>
  ) : store ? (
    <Link className="site-nav-cta" href="/dashboard">
      Dashboard
    </Link>
  ) : (
    <Link className="site-nav-cta" href="/create-store">
      Create store
    </Link>
  )

  return (
    <main className="home dark-shell reveal-on">
      <ScrollReveal />
      <SiteNav
        signedIn={Boolean(user)}
        hasStore={Boolean(store)}
        right={navButton}
      />

      <div className="home-shell">
        {!store ? (
          <>
            {/* Hero: text on the left, tilted label blocks on the right. */}
            <section className="home-hero">
              <div className="home-hero-copy">
                <h1 className="home-title">
                  Your own online store,
                  <br />
                  in one minute.
                </h1>
                <p className="home-text">
                  Pick a name and a logo. Your store gets its own address, its
                  own products and its own admin panel. All on one platform.
                </p>

                <div className="home-actions">
                  {!user ? (
                    <>
                      <Link
                        className="home-button home-button-primary"
                        href="/signup"
                      >
                        Start for free
                      </Link>
                      <Link className="home-button" href="/login">
                        I already have an account
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link
                        className="home-button home-button-primary"
                        href="/create-store"
                      >
                        Create your store
                      </Link>
                      <p className="home-signed-in">
                        Signed in as {user.email}. The same account also works
                        for shopping on any storefront.
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Decoration only: colored labels that show who can sell here. */}
              <div className="home-blocks" data-reveal aria-hidden="true">
                <span className="home-block is-cream">Store owners</span>
                <span className="home-block is-pink">Sellers</span>
                <span className="home-block is-orange">Creators</span>
                <span className="home-block is-blue">Local shops</span>
                <span className="home-block is-green">Brands</span>
                <span className="home-block is-mint">Makers</span>
              </div>
            </section>

            {/* Big numbers: what the platform gives you. */}
            <section className="home-stats">
              <article className="home-stat" data-reveal>
                <p className="home-stat-label">Store setup</p>
                <p className="home-stat-value">1 min</p>
                <p className="home-stat-text">
                  Sign up, name the store, pick a logo. Nothing to install.
                </p>
              </article>

              <article className="home-stat" data-reveal>
                <p className="home-stat-label">Products</p>
                <p className="home-stat-value">∞</p>
                <p className="home-stat-text">
                  Products, categories, options and stock, all in your panel.
                </p>
              </article>

              <article className="home-stat" data-reveal>
                <p className="home-stat-label">Storefront</p>
                <p className="home-stat-value">24/7</p>
                <p className="home-stat-text">
                  Your shop stays online on its own subdomain address.
                </p>
              </article>
            </section>

            {/* How it works: three steps. */}
            <section className="home-how" id="how">
              <div className="home-section-head" data-reveal>
                <p className="home-section-label">How it works</p>
                <h2 className="home-section-title">Live in three steps.</h2>
              </div>

              <ol className="home-steps">
                <li className="home-step" data-reveal>
                  <span className="home-step-number">01</span>
                  <h3 className="home-step-title">Make an account</h3>
                  <p className="home-step-text">
                    Sign up with your email and a password, then type the code
                    we send you.
                  </p>
                </li>
                <li className="home-step" data-reveal>
                  <span className="home-step-number">02</span>
                  <h3 className="home-step-title">Name your store</h3>
                  <p className="home-step-text">
                    Choose the name, the address and a logo. The preview updates
                    as you type.
                  </p>
                </li>
                <li className="home-step" data-reveal>
                  <span className="home-step-number">03</span>
                  <h3 className="home-step-title">Open your store</h3>
                  <p className="home-step-text">
                    Your storefront goes live on its own address. Products come
                    next.
                  </p>
                </li>
              </ol>
            </section>

            {/* Closing band: one clear button. */}
            <section className="home-cta" data-reveal>
              <div className="home-cta-copy">
                <p className="home-cta-label">Ready when you are</p>
                <h2 className="home-cta-title">
                  Dream big and grow on your own address.
                </h2>
                <p className="home-cta-text">
                  One account gives you a store, an admin panel and a storefront.
                  You keep every order in one place.
                </p>
              </div>

              <div className="home-cta-side">
                <Link
                  className="home-button home-button-primary"
                  href={!user ? '/signup' : '/create-store'}
                >
                  Start for free
                </Link>
                <div className="home-prompt" aria-hidden="true">
                  <span className="home-prompt-dots">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="home-prompt-text">
                    I want to start a store, <b>on my own address</b>.
                  </span>
                  <span className="home-prompt-icon">⧉</span>
                </div>
              </div>
            </section>
          </>
        ) : (
          <section className="home-panel" data-reveal>
            <div className="home-panel-head">
              <p className="home-panel-label">Your store</p>
              <p className="home-signed-in">{user.email}</p>
            </div>

            <div className="home-panel-body">
              <StoreLogo store={store} size={64} />
              <div className="home-store-body">
                <h1 className="home-store-name">{store.name}</h1>
                <p className="home-store-address">
                  {store.slug}.{rootDomain}
                </p>
              </div>
            </div>

            {store.description ? (
              <p className="home-panel-text">{store.description}</p>
            ) : null}

            <div className="home-panel-foot">
              <Link
                className="home-button home-button-primary"
                href="/dashboard"
              >
                Open dashboard
              </Link>
              <Link
                className="home-button"
                href={`/store/${store.slug}`}
                target="_blank"
              >
                View storefront
              </Link>
            </div>
          </section>
        )}
      </div>
      <PlatformFooter />
    </main>
  )
}
