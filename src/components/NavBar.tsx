import { useNavigate, useLocation } from 'react-router-dom'
import { pb } from '../lib/pb'

export default function NavBar() {
  const navigate = useNavigate()
  const location = useLocation()
  const username = pb.authStore.model?.username ?? pb.authStore.model?.name ?? 'user'

  function handleLogout() {
    pb.authStore.clear()
    navigate('/login')
  }

  const onRooms = location.pathname === '/rooms' || location.pathname === '/'

  return (
    <nav
      style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }}
      aria-label="Main navigation"
      className="flex"
    >
      <button
        onClick={() => navigate('/rooms')}
        aria-current={onRooms ? 'page' : undefined}
        style={{
          background: 'transparent',
          border: 'none',
          borderRight: '1px solid var(--color-border)',
          borderBottom: onRooms ? '2px solid var(--color-green)' : '2px solid transparent',
          color: onRooms ? 'var(--color-green)' : 'var(--color-muted)',
          fontFamily: 'monospace',
          fontSize: '11px',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          padding: '9px 18px',
          cursor: 'pointer',
        } as React.CSSProperties}
      >
        My_Rooms
      </button>
      <div
        style={{
          flex: 1,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'center',
          gap: '16px',
          paddingRight: '14px',
          fontSize: '11px',
          color: 'var(--color-dim)',
          letterSpacing: '0.06em',
        }}
        aria-hidden="true"
      >
        <span>{username}@archipelago</span>
        <button
          onClick={handleLogout}
          style={{
            background: 'transparent',
            border: '1px solid var(--color-border)',
            color: 'var(--color-muted)',
            fontFamily: 'monospace',
            fontSize: '10px',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            padding: '3px 8px',
            cursor: 'pointer',
          }}
          aria-label="Sign out"
        >
          logout
        </button>
      </div>
    </nav>
  )
}
