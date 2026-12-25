import VerifyOtpForm from '../../../admin/Auth/VerifyOtpForm'
import SiteNav from '../../../shared/SiteNav/SiteNav'
import { redirectIfLoggedIn } from '../../../backend/auth/redirect-if-logged-in'
import '../../../shared/DarkPage.css'
import '../../../admin/Auth/AuthPage.css'

export const metadata = {
  title: 'Verify email',
}

export default async function VerifyOtpPage({ searchParams }) {
  await redirectIfLoggedIn()

  // The email comes from the signup page as ?email=...
  const email = typeof searchParams.email === 'string' ? searchParams.email : ''

  return (
    <main className="dark-shell auth-shell">
      <SiteNav />
      <VerifyOtpForm email={email} />
    </main>
  )
}
