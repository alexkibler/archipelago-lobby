import { useEffect, useRef } from 'react'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
  triggerRef?: React.RefObject<HTMLElement | null>
}

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  onConfirm,
  onCancel,
  triggerRef,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const cancelBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open) {
      dialog.showModal()
      // Focus cancel button to avoid accidental destructive action
      cancelBtnRef.current?.focus()
    } else {
      dialog.close()
      // Return focus to the triggering element
      triggerRef?.current?.focus()
    }
  }, [open, triggerRef])

  // Close on backdrop click
  function handleDialogClick(e: React.MouseEvent<HTMLDialogElement>) {
    if (e.target === dialogRef.current) {
      onCancel()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      onClick={handleDialogClick}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onCancel()
      }}
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border2)',
        borderRadius: '4px',
        padding: '24px',
        maxWidth: '400px',
        width: '90vw',
        color: 'var(--color-text)',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <h2 style={{ fontSize: '16px', marginBottom: '12px', fontFamily: 'system-ui, sans-serif' }}>
        {title}
      </h2>
      <p style={{ fontSize: '14px', color: 'var(--color-muted)', marginBottom: '24px', lineHeight: 1.6 }}>
        {message}
      </p>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <button
          ref={cancelBtnRef}
          onClick={onCancel}
          style={{
            background: 'transparent',
            border: '1px solid var(--color-border2)',
            color: 'var(--color-text)',
            fontFamily: 'monospace',
            fontSize: '12px',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            padding: '7px 16px',
            cursor: 'pointer',
          }}
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          style={{
            background: 'var(--color-red-bg)',
            border: '1px solid #602020',
            color: 'var(--color-red)',
            fontFamily: 'monospace',
            fontSize: '12px',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            padding: '7px 16px',
            cursor: 'pointer',
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </dialog>
  )
}
