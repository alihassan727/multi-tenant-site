import SignupForm from '../../../admin/Auth/SignupForm'
import SiteNav from '../../../shared/SiteNav/SiteNav'
import { redirectIfLoggedIn } from '../../../backend/auth/redirect-if-logged-in'
import '../../../shared/PasswordInput/PasswordInput.css'
import '../../../shared/DarkPage.css'
import '../../../admin/Auth/AuthPage.css'

export const metadata = {
  title: 'Sign up',
}

export default async function SignupPage() {
  await redirectIfLoggedIn()

  return (
    <main className="dark-shell auth-shell">
      <SiteNav />
      <SignupForm />
    </main>
  )
}
