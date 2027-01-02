import LoginForm from '../../../admin/Auth/LoginForm'
import SiteNav from '../../../shared/SiteNav/SiteNav'
import PlatformFooter from '../../../shared/PlatformFooter/PlatformFooter'
import { redirectIfLoggedIn } from '../../../backend/auth/redirect-if-logged-in'
import '../../../shared/PasswordInput/PasswordInput.css'
import '../../../shared/DarkPage.css'
import '../../../admin/Auth/AuthPage.css'

export const metadata = {
  title: 'Login',
}

export default async function LoginPage() {
  await redirectIfLoggedIn()

  return (
    <main className="dark-shell auth-shell">
      <SiteNav />
      <LoginForm />
      <PlatformFooter />
    </main>
  )
}
