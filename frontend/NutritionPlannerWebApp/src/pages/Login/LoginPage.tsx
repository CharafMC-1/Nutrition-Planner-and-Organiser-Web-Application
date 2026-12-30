import { useEffect } from 'react'
import { LoginBrandPanel } from '../../components/Login/LoginBrandPanel'
import { LoginForm } from '../../components/Login/LoginForm'
import '../../styles/LoginPage.css'

/**
 * Destinations from the design blueprint. There is no client-side router yet, so
 * these are plain links; swap them for router navigation once one exists.
 */
const LOGIN_ROUTES = {
  register: '/signup',
  forgotPassword: '/forgot-password',
  privacy: '/privacy',
  terms: '/terms',
} as const

const COPYRIGHT_YEAR = new Date().getFullYear()

export default function LoginPage() {
  useEffect(() => {
    const previous = document.title
    document.title = 'Log in · Nouri'
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <div className="login-page">
      <LoginBrandPanel />

      <main className="login-main">
        <div className="login-card">
          <header className="login-header">
            <h1 className="login-title">Welcome back</h1>
            <p className="login-subtitle">Log in to continue your nutrition plan.</p>
          </header>

          <LoginForm forgotPasswordHref={LOGIN_ROUTES.forgotPassword} />

          <p className="login-switch">
            New to Nouri?{' '}
            <a className="login-link login-link--strong" href={LOGIN_ROUTES.register}>
              Create a free account
            </a>
          </p>
        </div>

        <footer className="login-footer">
          © {COPYRIGHT_YEAR} Nouri Health ·{' '}
          <a href={LOGIN_ROUTES.privacy}>Privacy</a> · <a href={LOGIN_ROUTES.terms}>Terms</a>
        </footer>
      </main>
    </div>
  )
}
