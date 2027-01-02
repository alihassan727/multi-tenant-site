import { CartProvider } from '../../../../customer/Cart/CartContext'
import ElasticScroll from '../../../../customer/ElasticScroll/ElasticScroll'
import StorefrontFooter from '../../../../customer/StorefrontFooter/StorefrontFooter'
import { getStoreFooter } from '../../../../backend/store/get-store-footer'
import '../../../../customer/Storefront.css'
import '../../../../customer/StorefrontPages.css'
import '../../../../customer/StorefrontFooter/StorefrontFooter.css'

// Saved theme is read before paint, so a dark storefront never flashes light.
const themeScript = `try{if(localStorage.getItem('sf-theme')==='dark'){document.documentElement.dataset.storefrontTheme='dark'}}catch(e){}`

// Every customer page gets the storefront theme here. Light is the default;
// the theme button in the top bar switches to dark with an ink-spread effect.
export default async function StoreLayout({ children, params }) {
  // Footer data comes from the store of this slug; unknown slugs show no footer.
  const footer = await getStoreFooter(params.slug)

  return (
    <CartProvider storeSlug={params.slug}>
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      <ElasticScroll>{children}</ElasticScroll>
      <StorefrontFooter data={footer} />
    </CartProvider>
  )
}
