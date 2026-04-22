import { useState, useEffect } from 'react'
import { getStorage } from '../utils/storage'

export function useChallengeState(site: string) {
  const [violations, setViolations] = useState(0)
  const [hardBlocked, setHardBlocked] = useState(false)

  useEffect(() => {
    getStorage().then((s) => {
      setViolations(s.violations[site] ?? 0)
      const until = s.hardBlockedUntil[site] ?? 0
      setHardBlocked(until > 0 && Date.now() < until)
    })
  }, [site])

  return { violations, hardBlocked }
}
