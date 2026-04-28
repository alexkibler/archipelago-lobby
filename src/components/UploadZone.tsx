import { useCallback, useId, useRef, useState } from 'react'
import { useDropzone } from 'react-dropzone'

interface UploadZoneProps {
  accept: Record<string, string[]>
  label: string
  onFile: (file: File) => void
  disabled?: boolean
}

export default function UploadZone({ accept, label, onFile, disabled }: UploadZoneProps) {
  const [dragAnnounce, setDragAnnounce] = useState('')
  const liveRegionId = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  const onDrop = useCallback(
    (accepted: File[]) => {
      setDragAnnounce('')
      if (accepted[0]) onFile(accepted[0])
    },
    [onFile],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    disabled,
    multiple: false,
    onDragEnter: () => setDragAnnounce('File ready to drop'),
    onDragLeave: () => setDragAnnounce(''),
  })

  const acceptedExts = Object.values(accept).flat().join(', ')

  return (
    <div
      role="region"
      aria-label={label}
      {...getRootProps()}
      style={{
        border: `1px dashed ${isDragActive ? 'var(--color-green-dim)' : 'var(--color-border2)'}`,
        padding: '18px',
        textAlign: 'center',
        cursor: disabled ? 'not-allowed' : 'pointer',
        background: isDragActive ? 'var(--color-green-bg)' : 'transparent',
        opacity: disabled ? 0.4 : 1,
        transition: 'border-color 0.15s, background 0.15s',
      }}
    >
      <input {...getInputProps()} ref={inputRef} />
      <div style={{ fontSize: '12px', color: 'var(--color-text)', letterSpacing: '0.06em', marginBottom: '4px' }}>
        &#8679; Drop files here
      </div>
      <div style={{ fontSize: '11px', color: 'var(--color-muted)' }}>
        {acceptedExts} accepted
      </div>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', marginTop: '10px' }}>
        <button
          type="button"
          onClick={(e) => { e.stopPropagation(); inputRef.current?.click() }}
          disabled={disabled}
          aria-label={`Browse for ${acceptedExts} file`}
          style={{
            background: 'transparent',
            border: '1px solid var(--color-border2)',
            color: 'var(--color-muted)',
            fontFamily: 'monospace',
            fontSize: '11px',
            padding: '4px 12px',
            cursor: disabled ? 'not-allowed' : 'pointer',
            letterSpacing: '0.06em',
          }}
        >
          Browse {acceptedExts}
        </button>
      </div>
      {/* Live region for drag announcements */}
      <div
        id={liveRegionId}
        aria-live="polite"
        aria-atomic="true"
        style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0,0,0,0)' }}
      >
        {dragAnnounce}
      </div>
    </div>
  )
}
