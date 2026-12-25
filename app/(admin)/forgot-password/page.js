import SiteNav from '../../../shared/SiteNav/SiteNav'
import ForgotPasswordForm from '../../../admin/Auth/ForgotPasswordForm'
import { redirectIfLoggedIn } from '../../../backend/auth/redirect-if-logged-in'
import '../../../shared/PasswordInput/PasswordInput.css'
import '../../../shared/DarkPage.css'
import '../../../admin/Auth/AuthPage.css'

export const metadata = {
  title: 'Forgot password',
}

export default async function ForgotPasswordPage() {
  await redirectIfLoggedIn()

  return (
    <main className="dark-shell auth-shell">
      <SiteNav />
      <ForgotPasswordForm />
    </main>
  )
}
