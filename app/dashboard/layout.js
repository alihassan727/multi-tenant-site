import Sidebar from '../../Component/Sidebar/Sidebar'
import { requireStore } from '../../backend/store/require-store'
import '../../Component-CSS/Dashboard.css'
import '../../Component-CSS/Sidebar.css'
import '../../Component-CSS/DashboardTheme.css'

export const metadata = {
  title: 'Dashboard',
}

export default async function DashboardLayout({ children }) {
  // Login check + store lookup happen here, once, for every admin page.
  const { user, store } = await requireStore()

  const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || ''

  return (
    <div className="dash">
      <Sidebar
        storeName={store.name}
        storeAddress={`${store.slug}.${rootDomain}`}
        storeHref={`/store/${store.slug}`}
        email={user.email}
      />
      <div className="dash-main">{children}</div>
    </div>
  )
}
