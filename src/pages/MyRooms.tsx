import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { pb } from '../lib/pb'
import { useRooms } from '../hooks/useRooms'
import NavBar from '../components/NavBar'
import RoomCard from '../components/RoomCard'
import NewRoomForm from '../components/NewRoomForm'

export default function MyRooms() {
  const navigate = useNavigate()
  const { rooms, loading, error, refetch } = useRooms()
  const [showNewRoom, setShowNewRoom] = useState(false)
  const newRoomBtnRef = useRef<HTMLButtonElement>(null)

  // Keyboard shortcut: N to open new room form
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'N' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        setShowNewRoom(true)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  if (!pb.authStore.isValid) {
    navigate('/login')
    return null
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <NavBar />
      <main style={{ padding: '20px', maxWidth: '860px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-muted)' }}>
            //{' '}
            <span style={{ color: 'var(--color-green)' }}>my_rooms</span>
            {' '}({rooms.length} total)
          </span>
          <button
            ref={newRoomBtnRef}
            onClick={() => setShowNewRoom(true)}
            aria-label="Create a new room"
            style={{
              background: 'transparent',
              border: '1px solid var(--color-green-dim)',
              color: 'var(--color-green)',
              fontFamily: 'monospace',
              fontSize: '11px',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              padding: '6px 14px',
              cursor: 'pointer',
            }}
          >
            + New_Room
          </button>
        </div>

        {showNewRoom && (
          <NewRoomForm
            onCreated={() => { setShowNewRoom(false); refetch() }}
            onCancel={() => {
              setShowNewRoom(false)
              newRoomBtnRef.current?.focus()
            }}
          />
        )}

        {loading && (
          <div style={{ fontSize: '12px', color: 'var(--color-muted)', padding: '20px 0' }}>Loading...</div>
        )}
        {error && (
          <div role="alert" style={{ fontSize: '12px', color: 'var(--color-red)', padding: '12px 0' }}>
            Error: {error}
          </div>
        )}

        {!loading && !error && rooms.length === 0 && (
          <div style={{ fontSize: '12px', color: 'var(--color-muted)', padding: '20px 0', borderTop: '1px solid var(--color-border)' }}>
            No rooms yet. Press <kbd style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border2)', padding: '1px 5px', fontSize: '11px' }}>N</kbd> or click + New_Room to create one.
          </div>
        )}

        {!loading && !error && rooms.length > 0 && (
          <div role="list" style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} filledSlots={0} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
