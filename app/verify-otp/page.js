import VerifyOtpForm from '../../Component/VerifyOtpForm/VerifyOtpForm'
import SiteNav from '../../Component/SiteNav/SiteNav'
import '../../Component-CSS/VerifyOtpForm.css'
import '../../Component-CSS/DarkPage.css'
import '../../Component-CSS/AuthPage.css'

export const metadata = {
  title: 'Verify email',
}

export default function VerifyOtpPage({ searchParams }) {
  // The email comes from the signup page as ?email=...
  const email = typeof searchParams.email === 'string' ? searchParams.email : ''

  return (
    <main className="dark-shell auth-shell">
      <SiteNav />
      <VerifyOtpForm email={email} />
    </main>
  )
}
