import { useState, useEffect } from 'react'
import { getStorage } from '../utils/storage'
import type { StorageSchema } from '../types'

export function useStats() {
  const [stats, setStats] = useState<StorageSchema['stats'] | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getStorage().then((s) => {
      setStats(s.stats)
      setLoading(false)
    })
  }, [])

  return { stats, loading }
}
