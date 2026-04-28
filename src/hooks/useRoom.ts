import { useState, useEffect, useCallback } from 'react'
import { pb } from '../lib/pb'
import type { Room, Slot } from '../lib/types'

interface UseRoomResult {
  room: Room | null
  slots: Slot[]
  loading: boolean
  error: string | null
  refetch: () => void
}

export function useRoom(slug: string): UseRoomResult {
  const [room, setRoom] = useState<Room | null>(null)
  const [slots, setSlots] = useState<Slot[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRoom = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const roomResult = await pb.collection('rooms').getFirstListItem<Room>(
        `url_slug = "${slug}"`,
      )
      setRoom(roomResult)

      const slotsResult = await pb.collection('slots').getList<Slot>(1, 500, {
        filter: `room = "${roomResult.id}"`,
        sort: 'slot_number',
        expand: 'submitter',
      })
      setSlots(slotsResult.items)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load room')
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    void fetchRoom()
  }, [fetchRoom])

  return { room, slots, loading, error, refetch: fetchRoom }
}
