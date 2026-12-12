import { CartProvider } from '../../../Component/Cart/CartContext'
import '../../../Component-CSS/Storefront.css'
import '../../../Component-CSS/StorefrontPages.css'

// Every customer page gets the dark storefront theme here, so no
// sub-page is left on the light theme by mistake.
export default function StoreLayout({ children, params }) {
  return <CartProvider storeSlug={params.slug}>{children}</CartProvider>
}
