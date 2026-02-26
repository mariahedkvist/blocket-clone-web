import { useEffect, useState } from 'react'
import { AuthForm } from './app/auth/AuthForm'
import { useCurrentUser } from './app/auth/queries'
import {
  clearStoredToken,
  getStoredToken,
} from './lib/api/api'

import './App.css'

function App() {
  const [token, setToken] = useState<string | null>(() => getStoredToken())
  const currentUser = useCurrentUser(!!token)

  useEffect(() => {
    if (
      currentUser.isError &&
      (currentUser.error as { response?: { status?: number } })?.response?.status === 401
    ) {
      clearStoredToken()
      const id = setTimeout(() => setToken(null), 0)
      return () => clearTimeout(id)
    }
  }, [currentUser.isError, currentUser.error])

  function handleLogout() {
    clearStoredToken()
    setToken(null)
  }

  if (currentUser.isSuccess && currentUser.data != null) {
    return (
      <>
        <p>Welcome {currentUser.data.email}!</p>
        <button type="button" onClick={handleLogout}>
          Log out
        </button>
      </>
    )
  }

  if (token != null && currentUser.isLoading) {
    return <p>Loading…</p>
  }

  return (
    <AuthForm
      onAuthSuccess={(accessToken) => {
        setToken(accessToken)
      }}
    />
  )
}

export default App
