import './App.css'
import LoginPage from './pages/Login/LoginPage'
import RegisterPage from './pages/Register/RegisterPage'

function App() {
  // No router yet: /signup shows Registration (blueprint screen 02); every other
  // path keeps showing Login (screen 01). Replace with the team's router once added.
  const isSignup = window.location.pathname.replace(/\/+$/, '') === '/signup'

  return (
    <>
      {isSignup ? <RegisterPage /> : <LoginPage />}
    </>
  )
}

export default App
