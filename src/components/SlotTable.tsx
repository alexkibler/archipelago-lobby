import React, { useRef, useState } from 'react'
import { pb } from '../lib/pb'
import type { Room, Slot } from '../lib/types'
import ConfirmDialog from './ConfirmDialog'
import UploadZone from './UploadZone'
import { parseYaml } from '../hooks/useYamlValidation'

interface SlotTableProps {
  room: Room
  slots: Slot[]
  isOpen: boolean
  onRefetch: () => void
}

export default function SlotTable({ room, slots, isOpen, onRefetch }: SlotTableProps) {
  const currentUserId = pb.authStore.model?.id
  const isCreator = room.creator === currentUserId

  const [deleteTarget, setDeleteTarget] = useState<Slot | null>(null)
  const [replaceTarget, setReplaceTarget] = useState<Slot | null>(null)
  const [replaceError, setReplaceError] = useState<string | null>(null)
  const [replacing, setReplacing] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const deleteTriggerRef = useRef<HTMLButtonElement | null>(null)
  const replaceErrorRef = useRef<HTMLDivElement>(null)
  const tableRef = useRef<HTMLTableElement>(null)

  const filledSlots = new Map(slots.map((s) => [s.slot_number, s]))
  const allSlotNumbers = Array.from({ length: room.total_slots }, (_, i) => i + 1)

  function canModify(slot: Slot) {
    return isCreator || slot.submitter === currentUserId
  }

  function handleDeleteClick(slot: Slot, btn: HTMLButtonElement) {
    deleteTriggerRef.current = btn
    setDeleteTarget(slot)
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await pb.collection('slots').delete(deleteTarget.id)
      setDeleteTarget(null)
      onRefetch()
      setTimeout(() => {
        const rows = tableRef.current?.querySelectorAll<HTMLElement>('tbody tr[tabindex="0"]')
        if (rows && rows.length > 0) {
          rows[0]?.focus()
        } else {
          tableRef.current?.querySelector<HTMLElement>('caption')?.focus()
        }
      }, 100)
    } catch {
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  async function handleReplaceFile(file: File) {
    if (!replaceTarget) return
    setReplaceError(null)
    setReplacing(true)
    try {
      const { gameName, slotName } = await parseYaml(file)
      if (gameName !== replaceTarget.game_name || slotName !== replaceTarget.slot_name) {
        const msg = `This YAML is for ${gameName} / ${slotName}, but this slot is ${replaceTarget.game_name} / ${replaceTarget.slot_name}. Upload the correct file or use a new slot.`
        setReplaceError(msg)
        setReplacing(false)
        setTimeout(() => replaceErrorRef.current?.focus(), 50)
        return
      }
      const formData = new FormData()
      formData.append('yaml_file', file)
      await pb.collection('slots').update(replaceTarget.id, formData)
      setReplaceTarget(null)
      onRefetch()
    } catch (err) {
      setReplaceError(err instanceof Error ? err.message : 'Replace failed')
      setTimeout(() => replaceErrorRef.current?.focus(), 50)
    } finally {
      setReplacing(false)
    }
  }

  function downloadYaml(slot: Slot) {
    const url = pb.files.getUrl(slot, slot.yaml_file)
    const a = document.createElement('a')
    a.href = url
    a.download = slot.yaml_file
    a.click()
  }

  function handleRowKeyDown(e: React.KeyboardEvent<HTMLTableRowElement>, idx: number) {
    const rows = tableRef.current?.querySelectorAll<HTMLElement>('tbody tr[tabindex="0"]')
    if (!rows) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      rows[idx + 1]?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      rows[idx - 1]?.focus()
    }
  }

  const filledCount = slots.length
  const openCount = room.total_slots - filledCount

  // Only count filled rows for arrow-key index tracking
  let filledRowIdx = -1

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
        <span style={{ fontSize: '11px', letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--color-muted)' }}>
          //{' '}
          <span style={{ color: 'var(--color-green)' }}>slots</span>
          {' '}({filledCount} filled, {openCount} open)
          {!isOpen && (
            <span
              aria-label="Room is closed"
              style={{ marginLeft: '12px', color: 'var(--color-muted)', fontSize: '10px' }}
            >
              [room closed]
            </span>
          )}
        </span>
      </div>

      {replaceTarget && (
        <div style={{ marginBottom: '12px' }}>
          <div style={{ fontSize: '11px', color: 'var(--color-muted)', marginBottom: '8px' }}>
            Replacing YAML for <strong style={{ color: 'var(--color-text)' }}>{replaceTarget.slot_name}</strong> ({replaceTarget.game_name})
            {' '}
            <button
              onClick={() => { setReplaceTarget(null); setReplaceError(null) }}
              style={{ background: 'transparent', border: 'none', color: 'var(--color-muted)', cursor: 'pointer', fontSize: '11px', textDecoration: 'underline', padding: 0, fontFamily: 'monospace' }}
            >
              cancel
            </button>
          </div>
          {replaceError && (
            <div
              ref={replaceErrorRef}
              role="alert"
              aria-live="assertive"
              tabIndex={-1}
              style={{
                background: 'var(--color-red-bg)',
                border: '1px solid #602020',
                color: 'var(--color-red)',
                padding: '10px 12px',
                fontSize: '12px',
                marginBottom: '8px',
              }}
            >
              {replaceError}
            </div>
          )}
          {!replacing && (
            <UploadZone
              accept={{ 'application/x-yaml': ['.yaml', '.yml'] }}
              label="Replace YAML file upload area"
              onFile={handleReplaceFile}
            />
          )}
          {replacing && (
            <div style={{ fontSize: '12px', color: 'var(--color-muted)', padding: '12px 0' }}>Uploading...</div>
          )}
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table
          ref={tableRef}
          aria-label="Room slots"
          style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px', tableLayout: 'fixed' }}
        >
          <caption
            tabIndex={-1}
            style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clip: 'rect(0,0,0,0)' }}
          >
            Room slots
          </caption>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-border2)' }}>
              <th scope="col" style={thStyle({ width: '34px' })}>#</th>
              <th scope="col" style={thStyle()}>Slot name</th>
              <th scope="col" style={thStyle()}>Game</th>
              <th scope="col" style={thStyle({ width: '120px', textAlign: 'right' })}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {allSlotNumbers.map((slotNum, outerIdx) => {
              const slot = filledSlots.get(slotNum)
              const isLast = outerIdx === allSlotNumbers.length - 1
              const rowBorder = isLast ? 'none' : '1px solid var(--color-border)'

              if (!slot) {
                return (
                  <tr key={slotNum} style={{ borderBottom: rowBorder }}>
                    <td style={tdStyle()}><span style={{ color: 'var(--color-dim)', fontSize: '11px' }}>{String(slotNum).padStart(2, '0')}</span></td>
                    <td aria-label="Empty slot" colSpan={3} style={{ ...tdStyle(), color: 'var(--color-dim)', fontStyle: 'italic', fontSize: '11px' }}>
                      — empty —
                    </td>
                  </tr>
                )
              }

              filledRowIdx++
              const currentFilledIdx = filledRowIdx
              const userCanModify = canModify(slot)

              return (
                <SlotRow
                  key={slot.id}
                  slot={slot}
                  rowStyle={{ borderBottom: rowBorder }}
                  isOpen={isOpen}
                  userCanModify={userCanModify}
                  filledRowIdx={currentFilledIdx}
                  onKeyDown={handleRowKeyDown}
                  onDownload={() => downloadYaml(slot)}
                  onReplace={(btn) => { void btn; setReplaceTarget(slot); setReplaceError(null) }}
                  onDelete={(btn) => handleDeleteClick(slot, btn)}
                />
              )
            })}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete slot"
        message={
          deleteTarget
            ? `Delete slot "${deleteTarget.slot_name}" (${deleteTarget.game_name})? This cannot be undone.`
            : ''
        }
        confirmLabel={deleting ? 'Deleting...' : 'Delete'}
        onConfirm={() => { void handleDeleteConfirm() }}
        onCancel={() => setDeleteTarget(null)}
        triggerRef={deleteTriggerRef as React.RefObject<HTMLElement | null>}
      />
    </div>
  )
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function thStyle(extra?: React.CSSProperties): React.CSSProperties {
  return {
    textAlign: 'left',
    padding: '7px 10px',
    fontSize: '10px',
    letterSpacing: '0.12em',
    textTransform: 'uppercase',
    color: 'var(--color-muted)',
    fontWeight: 'normal',
    ...extra,
  }
}

function tdStyle(extra?: React.CSSProperties): React.CSSProperties {
  return {
    padding: '10px',
    color: 'var(--color-text)',
    verticalAlign: 'middle',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
    ...extra,
  }
}

// ── SlotRow ───────────────────────────────────────────────────────────────────

interface SlotRowProps {
  slot: Slot
  rowStyle: React.CSSProperties
  isOpen: boolean
  userCanModify: boolean
  filledRowIdx: number
  onKeyDown: (e: React.KeyboardEvent<HTMLTableRowElement>, idx: number) => void
  onDownload: () => void
  onReplace: (btn: HTMLButtonElement) => void
  onDelete: (btn: HTMLButtonElement) => void
}

function SlotRow({
  slot,
  rowStyle,
  isOpen,
  userCanModify,
  filledRowIdx,
  onKeyDown,
  onDownload,
  onReplace,
  onDelete,
}: SlotRowProps) {
  return (
    <tr
      tabIndex={0}
      onKeyDown={(e) => onKeyDown(e, filledRowIdx)}
      style={rowStyle}
    >
      <td style={{ ...tdStyle(), color: 'var(--color-dim)', fontSize: '11px' }}>
        {String(slot.slot_number).padStart(2, '0')}
      </td>
      <td style={tdStyle()}>{slot.slot_name}</td>
      <td style={tdStyle()}>
        <span style={{
          display: 'inline-block',
          fontSize: '10px',
          color: 'var(--color-blue)',
          border: '1px solid var(--color-blue-border)',
          background: 'var(--color-blue-bg)',
          padding: '2px 8px',
          letterSpacing: '0.04em',
        }}>
          {slot.game_name}
        </span>
      </td>
      <td style={tdStyle({ textAlign: 'right' })}>
        <div role="group" aria-label={`Actions for slot ${slot.slot_name}`} style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
          <ActionBtn
            label={`Download YAML for ${slot.slot_name}`}
            hoverColor="blue"
            onClick={(_e, btn) => { void _e; onDownload(); void btn }}
          >
            DL
          </ActionBtn>
          {userCanModify && (
            <>
              <ActionBtn
                label={`Replace YAML for ${slot.slot_name}`}
                hoverColor="amber"
                disabled={!isOpen}
                onClick={(_e, btn) => { void _e; onReplace(btn) }}
              >
                REP
              </ActionBtn>
              <ActionBtn
                label={`Delete slot ${slot.slot_name}`}
                hoverColor="red"
                disabled={!isOpen}
                onClick={(_e, btn) => { void _e; onDelete(btn) }}
              >
                DEL
              </ActionBtn>
            </>
          )}
        </div>
      </td>
    </tr>
  )
}

// ── ActionBtn ─────────────────────────────────────────────────────────────────

const colorMap = {
  blue:  { color: 'var(--color-blue)',  border: 'var(--color-blue-border)', bg: 'var(--color-blue-bg)'  },
  amber: { color: 'var(--color-amber)', border: '#604020',                  bg: 'var(--color-amber-bg)' },
  red:   { color: 'var(--color-red)',   border: '#602020',                  bg: 'var(--color-red-bg)'   },
}

interface ActionBtnProps {
  label: string
  hoverColor: 'blue' | 'amber' | 'red'
  disabled?: boolean
  children: React.ReactNode
  onClick: (e: React.MouseEvent<HTMLButtonElement>, btn: HTMLButtonElement) => void
}

function ActionBtn({ label, hoverColor, disabled, children, onClick }: ActionBtnProps) {
  const [hovered, setHovered] = useState(false)
  const c = colorMap[hoverColor]

  return (
    <button
      aria-label={label}
      disabled={disabled}
      aria-disabled={disabled}
      onClick={(e) => onClick(e, e.currentTarget)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      style={{
        background: hovered && !disabled ? c.bg : 'transparent',
        border: `1px solid ${hovered && !disabled ? c.border : 'var(--color-border)'}`,
        color: hovered && !disabled ? c.color : 'var(--color-muted)',
        fontFamily: 'monospace',
        fontSize: '11px',
        padding: '4px 9px',
        cursor: disabled ? 'not-allowed' : 'pointer',
        letterSpacing: '0.04em',
        opacity: disabled ? 0.4 : 1,
        transition: 'all 0.1s',
      }}
    >
      {children}
    </button>
  )
}
