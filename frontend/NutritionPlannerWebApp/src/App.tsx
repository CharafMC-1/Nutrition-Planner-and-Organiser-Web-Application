import './App.css'
import LoginPage from './pages/Login/LoginPage'
import ProfilePage from './pages/Profile/ProfilePage'
import RegisterPage from './pages/Register/RegisterPage'

function App() {
  // No router yet: map the few built paths by hand. /signup → Registration
  // (screen 02), /settings/personal → Personal profile (screen 35); every other
  // path keeps showing Login (screen 01). Replace with the team's router once added.
  const path = window.location.pathname.replace(/\/+$/, '')

  return (
    <>
      {path === '/signup' ? (
        <RegisterPage />
      ) : path === '/settings/personal' || path === '/settings' ? (
        <ProfilePage />
      ) : (
        <LoginPage />
      )}
    </>
  )
}

export default App
