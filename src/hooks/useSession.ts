import { useState, useEffect } from 'react'
import { markChallengeComplete, isChallengeComplete } from '../utils/storage'

export function useSession(site: string) {
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    isChallengeComplete(site).then(setCompleted)
  }, [site])

  const complete = async () => {
    await markChallengeComplete(site)
    setCompleted(true)
  }

  return { completed, complete }
}
