import { useState } from 'react'
import { setStoredToken } from '../../lib/api/api'
import { useLogin, useRegister } from './queries'

type Mode = 'login' | 'register'

type AuthFormProps = {
  onAuthSuccess?: (accessToken: string) => void
}

export function AuthForm({ onAuthSuccess }: AuthFormProps) {
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [confirmPasswordMismatch, setConfirmPasswordMismatch] = useState(false)

  const login = useLogin()
  const register = useRegister()

  const isLogin = mode === 'login'
  const submitMutation = isLogin ? login : register

  function handleAuthSuccess(accessToken: string) {
    setStoredToken(accessToken)
    onAuthSuccess?.(accessToken)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (isLogin) {
      login.mutate(
        { email, password },
        {
          onSuccess: (data) => {
            handleAuthSuccess(data.accessToken)
          },
        },
      )
    } else {
      if (password !== confirmPassword) {
        setConfirmPasswordMismatch(true)
        return
      }
      setConfirmPasswordMismatch(false)
      register.mutate(
        { email, password, confirmPassword },
        {
          onSuccess: (data) => {
            handleAuthSuccess(data.accessToken)
          },
        },
      )
    }
  }

  const showMismatch = !isLogin && confirmPasswordMismatch

  const errorMessage =
    submitMutation.isError && submitMutation.error
      ? (submitMutation.error as { response?: { data?: { message?: string } }; message?: string })
            .response?.data?.message ?? (submitMutation.error as Error).message
      : null

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <button
          type="button"
          onClick={() => {
            setMode('login')
            setConfirmPasswordMismatch(false)
          }}
        >
          Login
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register')
            setConfirmPasswordMismatch(false)
          }}
        >
          Register
        </button>
      </div>

      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>

      {!isLogin && (
        <div>
          <label htmlFor="confirmPassword">Confirm password</label>
          <input
            id="confirmPassword"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>
      )}

      {showMismatch && <p role="alert">Passwords do not match.</p>}
      {errorMessage != null && <p role="alert">{errorMessage}</p>}

      <button type="submit" disabled={submitMutation.isPending}>
        {submitMutation.isPending ? 'Submitting...' : isLogin ? 'Login' : 'Register'}
      </button>
    </form>
  )
}
