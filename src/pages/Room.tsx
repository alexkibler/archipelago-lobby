import { useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { pb } from '../lib/pb'
import { useRoom } from '../hooks/useRoom'
import NavBar from '../components/NavBar'
import StatusPill from '../components/StatusPill'
import SlotTable from '../components/SlotTable'
import UploadZone from '../components/UploadZone'
import { parseYaml } from '../hooks/useYamlValidation'

export default function Room() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const { room, slots, loading, error, refetch } = useRoom(slug ?? '')

  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [statusMsg, setStatusMsg] = useState<string | null>(null)
  const submitErrorRef = useRef<HTMLDivElement>(null)

  // Escape key to close any open overlays is handled by ConfirmDialog natively

  if (!pb.authStore.isValid) {
    navigate('/login')
    return null
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
        <NavBar />
        <main style={{ padding: '20px', maxWidth: '860px', margin: '0 auto' }}>
          <div style={{ fontSize: '12px', color: 'var(--color-muted)', padding: '20px 0' }}>Loading room...</div>
        </main>
      </div>
    )
  }

  if (error || !room) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
        <NavBar />
        <main style={{ padding: '20px', maxWidth: '860px', margin: '0 auto' }}>
          <div role="alert" style={{ fontSize: '12px', color: 'var(--color-red)', padding: '20px 0' }}>
            {error ?? 'Room not found'}
          </div>
        </main>
      </div>
    )
  }

  const isOpen = new Date(room.closes_at) > new Date()
  const currentUserId = pb.authStore.model?.id
  const isCreator = room.creator === currentUserId
  const filledCount = slots.length

  async function handleYamlUpload(file: File) {
    setSubmitError(null)
    setSubmitting(true)
    try {
      // Check slot limit
      const existing = await pb.collection('slots').getList(1, 50, {
        filter: `room = "${room!.id}" && submitter = "${currentUserId}"`,
      })
      if (existing.totalItems >= room!.max_games_per_user) {
        setSubmitError(
          `You have reached the limit of ${room!.max_games_per_user} game(s) per user for this room.`,
        )
        setSubmitting(false)
        setTimeout(() => submitErrorRef.current?.focus(), 50)
        return
      }

      const { gameName, slotName } = await parseYaml(file)

      // Assign next available slot number
      const usedNums = new Set(slots.map((s) => s.slot_number))
      let nextSlot = 1
      while (usedNums.has(nextSlot)) nextSlot++

      if (nextSlot > room!.total_slots) {
        setSubmitError('This room is full — no open slots remain.')
        setSubmitting(false)
        setTimeout(() => submitErrorRef.current?.focus(), 50)
        return
      }

      const formData = new FormData()
      formData.append('room', room!.id)
      formData.append('slot_number', String(nextSlot))
      formData.append('slot_name', slotName)
      formData.append('game_name', gameName)
      formData.append('submitter', currentUserId ?? '')
      formData.append('yaml_file', file)

      await pb.collection('slots').create(formData)
      setStatusMsg(`Slot ${nextSlot} submitted — ${slotName} (${gameName})`)
      refetch()
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Upload failed')
      setTimeout(() => submitErrorRef.current?.focus(), 50)
    } finally {
      setSubmitting(false)
    }
  }

  function formatDate(iso: string) {
    return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)' }}>
      <NavBar />
      <main style={{ padding: '20px', maxWidth: '860px', margin: '0 auto' }}>
        <button
          onClick={() => navigate('/rooms')}
          aria-label="Back to My Rooms"
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--color-muted)',
            fontFamily: 'monospace',
            fontSize: '11px',
            letterSpacing: '0.06em',
            cursor: 'pointer',
            padding: 0,
            marginBottom: '14px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          ← my_rooms
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
          <h1 style={{ fontSize: '16px', color: 'var(--color-text)', letterSpacing: '0.02em', margin: 0 }}>
            {room.name}
          </h1>
          <StatusPill open={isOpen} />
        </div>

        {room.description && (
          <p style={{ fontSize: '12px', color: 'var(--color-muted)', lineHeight: 1.7, marginBottom: '16px', borderLeft: '2px solid var(--color-border2)', paddingLeft: '10px' }}>
            {room.description}
          </p>
        )}

        {/* Stats */}
        <div role="list" aria-label="Room details" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px', marginBottom: '16px' }}>
          {[
            { label: 'URL slug', value: room.url_slug, accent: true },
            { label: 'Slots', value: `${filledCount} / ${room.total_slots}`, accent: false },
            { label: 'Per user', value: String(room.max_games_per_user), accent: false },
            { label: 'Closes', value: formatDate(room.closes_at), accent: false },
          ].map(({ label, value, accent }) => (
            <div key={label} role="listitem" style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', padding: '10px 12px' }}>
              <div style={{ fontSize: '10px', color: 'var(--color-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '4px' }}>{label}</div>
              <div style={{ fontSize: accent ? '12px' : '15px', color: accent ? 'var(--color-green)' : 'var(--color-text)' }}>{value}</div>
            </div>
          ))}
        </div>

        {/* Status bar */}
        {statusMsg && (
          <div
            aria-live="polite"
            aria-atomic="true"
            style={{ background: 'var(--color-green-bg)', border: '1px solid var(--color-green-dim)', color: 'var(--color-green)', padding: '10px 12px', fontSize: '12px', marginBottom: '14px' }}
          >
            {statusMsg}
          </div>
        )}

        {/* Submit error */}
        {submitError && (
          <div
            ref={submitErrorRef}
            role="alert"
            aria-live="assertive"
            tabIndex={-1}
            style={{ background: 'var(--color-red-bg)', border: '1px solid #602020', color: 'var(--color-red)', padding: '10px 12px', fontSize: '12px', marginBottom: '14px' }}
          >
            {submitError}
          </div>
        )}

        {/* Upload zone — only when open */}
        {isOpen && (
          <div style={{ marginBottom: '16px' }}>
            {submitting ? (
              <div style={{ fontSize: '12px', color: 'var(--color-muted)', padding: '12px 0' }}>Uploading...</div>
            ) : (
              <UploadZone
                accept={{ 'application/x-yaml': ['.yaml', '.yml'] }}
                label="File upload area"
                onFile={(file) => { void handleYamlUpload(file) }}
              />
            )}
          </div>
        )}

        {/* APworld download if present and user is creator */}
        {isCreator && room.apworld_file && (
          <div style={{ marginBottom: '16px' }}>
            <a
              href={pb.files.getUrl(room, room.apworld_file)}
              download={room.apworld_file}
              style={{ fontSize: '11px', color: 'var(--color-blue)', textDecoration: 'none', letterSpacing: '0.06em' }}
            >
              ↓ Download APWorld file
            </a>
          </div>
        )}

        <SlotTable room={room} slots={slots} isOpen={isOpen} onRefetch={refetch} />
      </main>
    </div>
  )
}
