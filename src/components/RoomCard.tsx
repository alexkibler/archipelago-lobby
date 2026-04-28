import { useNavigate } from 'react-router-dom'
import type { Room } from '../lib/types'
import StatusPill from './StatusPill'

interface RoomCardProps {
  room: Room
  filledSlots: number
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function RoomCard({ room, filledSlots }: RoomCardProps) {
  const navigate = useNavigate()
  const isOpen = new Date(room.closes_at) > new Date()

  function handleActivate() {
    navigate(`/rooms/${room.url_slug}`)
  }

  const closesLabel = isOpen ? 'Closes' : 'Closed'
  const ariaLabel = `${room.name}, ${isOpen ? 'open' : 'closed'}, ${closesLabel} ${formatDate(room.closes_at)}, ${filledSlots} of ${room.total_slots} slots filled`

  return (
    <div
      role="listitem"
      tabIndex={0}
      aria-label={ariaLabel}
      onClick={handleActivate}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          handleActivate()
        }
      }}
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        padding: '13px 16px',
        cursor: 'pointer',
      }}
      className="room-card"
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '7px' }}>
        <span style={{ fontSize: '13px', color: 'var(--color-text)' }}>{room.name}</span>
        <StatusPill open={isOpen} />
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 0 }}>
        <span style={{ fontSize: '11px', color: 'var(--color-muted)', paddingRight: '16px' }}>
          {closesLabel}&nbsp;<strong style={{ color: 'var(--color-text)', fontWeight: 'normal' }}>{formatDate(room.closes_at)}</strong>
        </span>
        <span style={{ fontSize: '11px', color: 'var(--color-muted)', paddingRight: '16px' }}>
          Slots&nbsp;<strong style={{ color: 'var(--color-text)', fontWeight: 'normal' }}>{filledSlots} / {room.total_slots}</strong>
        </span>
        <span style={{ fontSize: '11px', color: 'var(--color-muted)', paddingRight: '16px' }}>
          Per user&nbsp;<strong style={{ color: 'var(--color-text)', fontWeight: 'normal' }}>{room.max_games_per_user}</strong>
        </span>
      </div>
      <div style={{
        fontSize: '10px',
        color: 'var(--color-dim)',
        marginTop: '7px',
        borderTop: '1px solid var(--color-border)',
        paddingTop: '6px',
        letterSpacing: '0.04em',
      }}>
        <span style={{ color: 'var(--color-green)', opacity: 0.6 }}>archipelago.gg/room/</span>{room.url_slug}
      </div>
    </div>
  )
}
