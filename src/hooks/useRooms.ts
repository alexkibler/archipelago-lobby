import { useState, useEffect, useCallback } from 'react'
import { pb } from '../lib/pb'
import type { Room } from '../lib/types'

interface UseRoomsResult {
  rooms: Room[]
  loading: boolean
  error: string | null
  refetch: () => void
}

export function useRooms(): UseRoomsResult {
  const [rooms, setRooms] = useState<Room[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchRooms = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const userId = pb.authStore.model?.id
      if (!userId) throw new Error('Not authenticated')
      const result = await pb.collection('rooms').getList<Room>(1, 200, {
        filter: `creator = "${userId}"`,
        sort: '-created',
      })
      setRooms(result.items)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load rooms')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchRooms()
  }, [fetchRooms])

  return { rooms, loading, error, refetch: fetchRooms }
}
