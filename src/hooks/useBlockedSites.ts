import { useState, useEffect, useCallback } from 'react'
import { getStorage, setStorage } from '../utils/storage'

export function useBlockedSites() {
  const [sites, setSites] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getStorage().then((s) => {
      setSites(s.blockedSites)
      setLoading(false)
    })
  }, [])

  const addSite = useCallback(async (site: string) => {
    const clean = site.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '').toLowerCase()
    if (!clean) return
    const current = await getStorage()
    if (current.blockedSites.includes(clean)) return
    const updated = [...current.blockedSites, clean]
    await setStorage({ blockedSites: updated })
    setSites(updated)
  }, [])

  const removeSite = useCallback(async (site: string) => {
    const current = await getStorage()
    const updated = current.blockedSites.filter((s) => s !== site)
    await setStorage({ blockedSites: updated })
    setSites(updated)
  }, [])

  return { sites, addSite, removeSite, loading }
}
