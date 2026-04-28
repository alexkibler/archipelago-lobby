interface StatusPillProps {
  open: boolean
}

export default function StatusPill({ open }: StatusPillProps) {
  return (
    <span
      style={{
        fontSize: '10px',
        letterSpacing: '0.1em',
        textTransform: 'uppercase' as const,
        padding: '2px 8px',
        border: '1px solid',
        display: 'inline-block',
        borderRadius: 0,
        color: open ? 'var(--color-green)' : 'var(--color-muted)',
        borderColor: open ? 'var(--color-green-dim)' : 'var(--color-dim)',
        background: open ? 'var(--color-green-bg)' : 'transparent',
      }}
    >
      {open ? 'Open' : 'Closed'}
    </span>
  )
}
