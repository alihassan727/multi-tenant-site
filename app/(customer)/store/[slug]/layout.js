import { CartProvider } from '../../../../customer/Cart/CartContext'
import ElasticScroll from '../../../../customer/ElasticScroll/ElasticScroll'
import '../../../../customer/Storefront.css'
import '../../../../customer/StorefrontPages.css'

// Saved theme is read before paint, so a dark storefront never flashes light.
const themeScript = `try{if(localStorage.getItem('sf-theme')==='dark'){document.documentElement.dataset.storefrontTheme='dark'}}catch(e){}`

// Every customer page gets the storefront theme here. Light is the default;
// the theme button in the top bar switches to dark with an ink-spread effect.
export default function StoreLayout({ children, params }) {
  return (
    <CartProvider storeSlug={params.slug}>
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      <ElasticScroll>{children}</ElasticScroll>
    </CartProvider>
  )
}
