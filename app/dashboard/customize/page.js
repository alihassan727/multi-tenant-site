import Link from 'next/link'
import HeroForm from '../../../Component/HeroForm/HeroForm'
import FeatureEditor from '../../../Component/FeatureEditor/FeatureEditor'
import { requireStore } from '../../../backend/store/require-store'
import { getStoreHome } from '../../../backend/store/get-store-home'
import '../../../Component-CSS/Customize.css'
import '../../../Component-CSS/ImagePicker.css'
import '../../../Component-CSS/Products.css'
import '../../../Component-CSS/StoreForm.css'
import '../../../Component-CSS/StoreSettingsForm.css'

export const metadata = {
  title: 'Home page',
}

// Admin control of the store home page: hero, features, featured categories.
export default async function CustomizePage() {
  const { store } = await requireStore()

  // The same loader as the storefront, so the form shows the saved features.
  const home = await getStoreHome(store.slug)
  const data = home || store

  return (
    <>
      <header className="dash-header">
        <h1 className="dash-title">Home page</h1>
        <p className="dash-sub">
          Choose what customers see first on your store page.
        </p>
      </header>

      <section className="custom-section">
        <div className="custom-section-head">
          <h2 className="custom-section-title">Hero section</h2>
          <p className="custom-section-sub">
            The big image and text at the top of the home page.
          </p>
        </div>
        <HeroForm store={data} />
      </section>

      <section className="custom-section">
        <div className="custom-section-head">
          <h2 className="custom-section-title">Features</h2>
          <p className="custom-section-sub">
            Short lines under the hero, like delivery or payment promises.
          </p>
        </div>
        <FeatureEditor features={data.features || []} />
      </section>

      <section className="custom-section">
        <div className="custom-section-head">
          <h2 className="custom-section-title">Featured categories</h2>
          <p className="custom-section-sub">
            Pick a category on the{' '}
            <Link href="/dashboard/categories">Categories page</Link> and tick
            &quot;Show on home page&quot;. Its card appears here.
          </p>
        </div>
      </section>
    </>
  )
}
