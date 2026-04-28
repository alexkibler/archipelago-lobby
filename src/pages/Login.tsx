import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { pb } from '../lib/pb'

export default function Login() {
  const navigate = useNavigate()
  const h1Ref = useRef<HTMLHeadingElement>(null)
  const [emailOpen, setEmailOpen] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Redirect if already authed
  useEffect(() => {
    if (pb.authStore.isValid) {
      navigate('/rooms', { replace: true })
    }
  }, [navigate])

  async function handleDiscord() {
    setError(null)
    setLoading(true)
    try {
      await pb.collection('users').authWithOAuth2({ provider: 'discord' })
      navigate('/rooms', { replace: true })
      // Focus h1 after login (focus management)
      setTimeout(() => h1Ref.current?.focus(), 100)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Discord login failed')
    } finally {
      setLoading(false)
    }
  }

  async function handleEmailLogin(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await pb.collection('users').authWithPassword(email, password)
      navigate('/rooms', { replace: true })
      setTimeout(() => h1Ref.current?.focus(), 100)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--color-bg)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
    }}>
      <div style={{ width: '100%', maxWidth: '380px' }}>
        {/* Titlebar */}
        <div style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderBottom: 'none',
          padding: '8px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
        }} aria-hidden="true">
          <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#ff6058', display: 'inline-block' }} />
          <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#febc2e', display: 'inline-block' }} />
          <span style={{ width: 11, height: 11, borderRadius: '50%', background: '#28c840', display: 'inline-block' }} />
          <span style={{ flex: 1, textAlign: 'center', fontSize: '11px', color: 'var(--color-muted)', letterSpacing: '0.08em' }}>
            archipelago // room-manager v0.1
          </span>
        </div>

        <div style={{
          background: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          padding: '32px 28px',
        }}>
          <h1
            ref={h1Ref}
            tabIndex={-1}
            style={{ fontSize: '16px', color: 'var(--color-text)', letterSpacing: '0.04em', marginBottom: '8px', outline: 'none' }}
          >
            Archipelago Room Manager
          </h1>
          <p style={{ fontSize: '11px', color: 'var(--color-muted)', marginBottom: '28px', letterSpacing: '0.06em' }}>
            Sign in to manage your multiworld rooms.
          </p>

          {error && (
            <div
              role="alert"
              aria-live="assertive"
              style={{
                background: 'var(--color-red-bg)',
                border: '1px solid #602020',
                color: 'var(--color-red)',
                padding: '10px 12px',
                fontSize: '12px',
                marginBottom: '16px',
              }}
            >
              {error}
            </div>
          )}

          {/* Discord CTA */}
          <button
            onClick={() => { void handleDiscord() }}
            disabled={loading}
            style={{
              width: '100%',
              background: '#5865f2',
              border: '1px solid #4752c4',
              color: '#fff',
              fontFamily: 'monospace',
              fontSize: '13px',
              letterSpacing: '0.06em',
              padding: '10px',
              cursor: loading ? 'not-allowed' : 'pointer',
              textTransform: 'uppercase',
              opacity: loading ? 0.6 : 1,
              marginBottom: '16px',
            }}
          >
            {loading ? 'Signing in...' : 'Sign in with Discord'}
          </button>

          {/* Email fallback toggle */}
          <button
            onClick={() => setEmailOpen((v) => !v)}
            aria-expanded={emailOpen}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--color-muted)',
              fontFamily: 'monospace',
              fontSize: '11px',
              letterSpacing: '0.06em',
              cursor: 'pointer',
              padding: 0,
              textDecoration: 'underline',
              display: 'block',
              marginBottom: emailOpen ? '14px' : 0,
            }}
          >
            {emailOpen ? '▲ hide' : '▼ email / password fallback'}
          </button>

          {emailOpen && (
            <form onSubmit={(e) => { void handleEmailLogin(e) }} noValidate>
              <label style={labelStyle} htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={inputStyle}
              />
              <label style={labelStyle} htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                style={{ ...inputStyle, marginBottom: '16px' }}
              />
              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%',
                  background: 'var(--color-green-bg)',
                  border: '1px solid var(--color-green-dim)',
                  color: 'var(--color-green)',
                  fontFamily: 'monospace',
                  fontSize: '12px',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  padding: '9px',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  opacity: loading ? 0.6 : 1,
                }}
              >
                {loading ? 'Signing in...' : 'Sign in'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '10px',
  letterSpacing: '0.1em',
  textTransform: 'uppercase',
  color: 'var(--color-muted)',
  marginBottom: '4px',
  marginTop: '12px',
}

const inputStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  background: 'var(--color-bg)',
  border: '1px solid var(--color-border2)',
  color: 'var(--color-text)',
  fontFamily: 'monospace',
  fontSize: '13px',
  padding: '7px 10px',
  marginBottom: '4px',
  outline: 'none',
}
