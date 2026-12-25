import SiteNav from '../../../shared/SiteNav/SiteNav'
import ResetPasswordForm from '../../../admin/Auth/ResetPasswordForm'
import '../../../shared/PasswordInput/PasswordInput.css'
import '../../../shared/DarkPage.css'
import '../../../admin/Auth/AuthPage.css'

export const metadata = {
  title: 'Reset password',
}

// No login redirect here: the email link creates a short recovery session.
export default function ResetPasswordPage() {
  return (
    <main className="dark-shell auth-shell">
      <SiteNav />
      <ResetPasswordForm />
    </main>
  )
}
