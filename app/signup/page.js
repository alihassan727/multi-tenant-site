import SignupForm from '../../Component/SignupForm/SignupForm'
import SiteNav from '../../Component/SiteNav/SiteNav'
import '../../Component-CSS/SignupForm.css'
import '../../Component-CSS/PasswordInput.css'
import '../../Component-CSS/DarkPage.css'
import '../../Component-CSS/AuthPage.css'

export const metadata = {
  title: 'Sign up',
}

export default function SignupPage() {
  return (
    <main className="dark-shell auth-shell">
      <SiteNav />
      <SignupForm />
    </main>
  )
}
