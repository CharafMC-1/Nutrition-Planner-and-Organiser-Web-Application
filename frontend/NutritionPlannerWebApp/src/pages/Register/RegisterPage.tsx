import { useEffect, useState } from 'react'
import { RegisterBrandPanel } from '../../components/Register/RegisterBrandPanel'
import { RegisterForm } from '../../components/Register/RegisterForm'
import { CheckCircleIcon } from '../Login/icons'
import { REGISTER_ROUTES } from './routes'
// Shared Nouri auth look (tokens, split layout, inputs, buttons, alerts, toast) comes
// from the Login stylesheet, unchanged; RegisterPage.css only adds screen-02 pieces.
import '../Login/LoginPage.css'
import '../../styles/RegisterPage.css'

const COPYRIGHT_YEAR = new Date().getFullYear()

export default function RegisterPage() {
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    const previous = document.title
    document.title = 'Create your account · Nouri'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <div className="login-page register-page">
      <RegisterBrandPanel />

      <main className="login-main">
        <div className="login-card">
          <header className="login-header">
            <h1 className="login-title">Create your account</h1>
            <p className="login-subtitle">Start with a 14-day free Premium trial. No card required.</p>
          </header>

          <RegisterForm onSuccess={setToast} />

          <p className="login-switch">
            Already have an account?{' '}
            <a className="login-link login-link--strong" href={REGISTER_ROUTES.login}>
              Log in
            </a>
          </p>
        </div>

        <footer className="login-footer">
          © {COPYRIGHT_YEAR} Nouri Health · <a href={REGISTER_ROUTES.privacy}>Privacy</a> ·{' '}
          <a href={REGISTER_ROUTES.terms}>Terms</a>
        </footer>
      </main>

      <div className="login-toast-region" role="status" aria-live="polite">
        {toast && (
          <div className="login-toast">
            <CheckCircleIcon className="login-toast__icon" />
            {toast}
          </div>
        )}
      </div>
    </div>
  )
}
