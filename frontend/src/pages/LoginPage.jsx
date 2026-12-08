import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuth from '../context/useAuth.js'

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(event) {
    const { name, value } = event.target
    setCredentials((current) => ({ ...current, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      await login(credentials)
      navigate('/book')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="login-layout">
      <div className="welcome-panel">
        <p className="eyebrow">YOUR HEALTH, IN GOOD HANDS</p>
        <h1>Better care, without the waiting room.</h1>
        <p>
          Book a visit with trusted specialists, keep your appointments close,
          and spend more time focused on feeling better.
        </p>
        <div className="welcome-stat">
          <span className="stat-icon" aria-hidden="true">+</span>
          <span><strong>Care that fits your day</strong><br />Simple clinic and video visits</span>
        </div>
      </div>
      <form className="form-card login-card" onSubmit={handleSubmit}>
        <p className="eyebrow">WELCOME TO MEDISLOT</p>
        <h2>Sign in</h2>
        <p className="muted-copy">Use your patient or doctor account to continue.</p>
        <label>
          Email address
          <input
            autoComplete="email"
            name="email"
            onChange={handleChange}
            placeholder="you@example.com"
            required
            type="email"
            value={credentials.email}
          />
        </label>
        <label>
          Password
          <input
            autoComplete="current-password"
            name="password"
            onChange={handleChange}
            placeholder="Enter your password"
            required
            type="password"
            value={credentials.password}
          />
        </label>
        {error && <p className="error-message" role="alert">{error}</p>}
        <button className="button button-primary button-full" disabled={loading} type="submit">
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </section>
  )
}

export default LoginPage
