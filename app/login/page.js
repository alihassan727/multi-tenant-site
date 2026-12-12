import LoginForm from '../../Component/LoginForm/LoginForm'
import SiteNav from '../../Component/SiteNav/SiteNav'
import '../../Component-CSS/LoginForm.css'
import '../../Component-CSS/PasswordInput.css'
import '../../Component-CSS/DarkPage.css'
import '../../Component-CSS/AuthPage.css'

export const metadata = {
  title: 'Login',
}

export default function LoginPage() {
  return (
    <main className="dark-shell auth-shell">
      <SiteNav />
      <LoginForm />
    </main>
  )
}
