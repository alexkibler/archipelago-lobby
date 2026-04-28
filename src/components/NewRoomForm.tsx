import { useRef, useState } from 'react'
import { pb } from '../lib/pb'
import UploadZone from './UploadZone'

interface NewRoomFormProps {
  onCreated: () => void
  onCancel: () => void
}

export default function NewRoomForm({ onCreated, onCancel }: NewRoomFormProps) {
  const [name, setName] = useState('')
  const [urlSlug, setUrlSlug] = useState('')
  const [description, setDescription] = useState('')
  const [maxGames, setMaxGames] = useState(2)
  const [totalSlots, setTotalSlots] = useState(16)
  const [closesAt, setClosesAt] = useState('')
  const [apworldFile, setApworldFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const errorRef = useRef<HTMLDivElement>(null)

  function slugify(s: string) {
    return s.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
  }

  function handleNameChange(v: string) {
    setName(v)
    if (!urlSlug || urlSlug === slugify(name)) {
      setUrlSlug(slugify(v))
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSaving(true)
    try {
      const formData = new FormData()
      formData.append('name', name)
      formData.append('url_slug', urlSlug)
      formData.append('description', description)
      formData.append('max_games_per_user', String(maxGames))
      formData.append('total_slots', String(totalSlots))
      formData.append('closes_at', closesAt)
      formData.append('creator', pb.authStore.model?.id ?? '')
      if (apworldFile) formData.append('apworld_file', apworldFile)
      await pb.collection('rooms').create(formData)
      onCreated()
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create room'
      setError(msg)
      setTimeout(() => errorRef.current?.focus(), 50)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{
      background: 'var(--color-surface)',
      border: '1px solid var(--color-border2)',
      padding: '20px',
      marginBottom: '16px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <span style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-muted)' }}>
          //{' '}<span style={{ color: 'var(--color-green)' }}>new_room</span>
        </span>
        <button
          onClick={onCancel}
          style={{ background: 'transparent', border: 'none', color: 'var(--color-muted)', cursor: 'pointer', fontSize: '11px', textDecoration: 'underline', padding: 0, fontFamily: 'monospace' }}
        >
          cancel
        </button>
      </div>

      {error && (
        <div
          ref={errorRef}
          role="alert"
          aria-live="assertive"
          tabIndex={-1}
          style={{ background: 'var(--color-red-bg)', border: '1px solid #602020', color: 'var(--color-red)', padding: '10px 12px', fontSize: '12px', marginBottom: '14px' }}
        >
          {error}
        </div>
      )}

      <form onSubmit={(e) => { void handleSubmit(e) }} noValidate>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
          <div>
            <label style={labelStyle} htmlFor="nr-name">Room name *</label>
            <input id="nr-name" type="text" value={name} onChange={(e) => handleNameChange(e.target.value)} required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle} htmlFor="nr-slug">URL slug *</label>
            <input id="nr-slug" type="text" value={urlSlug} onChange={(e) => setUrlSlug(slugify(e.target.value))} required style={inputStyle} />
          </div>
        </div>

        <div style={{ marginBottom: '12px' }}>
          <label style={labelStyle} htmlFor="nr-desc">Description</label>
          <textarea id="nr-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={2} style={{ ...inputStyle, resize: 'vertical' }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '12px' }}>
          <div>
            <label style={labelStyle} htmlFor="nr-max">Max per user *</label>
            <input id="nr-max" type="number" min={1} max={99} value={maxGames} onChange={(e) => setMaxGames(Number(e.target.value))} required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle} htmlFor="nr-total">Total slots *</label>
            <input id="nr-total" type="number" min={1} max={999} value={totalSlots} onChange={(e) => setTotalSlots(Number(e.target.value))} required style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle} htmlFor="nr-closes">Closes at *</label>
            <input id="nr-closes" type="datetime-local" value={closesAt} onChange={(e) => setClosesAt(e.target.value)} required style={inputStyle} />
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <div style={labelStyle}>APWorld file (optional)</div>
          {apworldFile ? (
            <div style={{ fontSize: '12px', color: 'var(--color-muted)' }}>
              {apworldFile.name}{' '}
              <button type="button" onClick={() => setApworldFile(null)} style={{ background: 'transparent', border: 'none', color: 'var(--color-muted)', cursor: 'pointer', textDecoration: 'underline', fontSize: '11px', padding: 0, fontFamily: 'monospace' }}>remove</button>
            </div>
          ) : (
            <UploadZone
              accept={{ 'application/octet-stream': ['.apworld'] }}
              label="APWorld file upload area"
              onFile={setApworldFile}
            />
          )}
        </div>

        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
          <button
            type="button"
            onClick={onCancel}
            style={{ background: 'transparent', border: '1px solid var(--color-border2)', color: 'var(--color-text)', fontFamily: 'monospace', fontSize: '11px', letterSpacing: '0.06em', textTransform: 'uppercase', padding: '7px 16px', cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            style={{ background: 'var(--color-green-bg)', border: '1px solid var(--color-green-dim)', color: 'var(--color-green)', fontFamily: 'monospace', fontSize: '11px', letterSpacing: '0.08em', textTransform: 'uppercase', padding: '7px 16px', cursor: saving ? 'not-allowed' : 'pointer', opacity: saving ? 0.6 : 1 }}
          >
            {saving ? 'Creating...' : 'Create Room'}
          </button>
        </div>
      </form>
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
  outline: 'none',
}
