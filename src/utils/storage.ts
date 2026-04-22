import type { StorageSchema, SessionSchema, Difficulty } from '../types'

const STORAGE_KEY = 'focusBitch' as const
const SESSION_KEY = 'focusBitchSession' as const

const defaultStorage: StorageSchema = {
  blockedSites: [],
  studyGoal: '',
  isActive: true,
  difficulty: 'normal',
  violations: {},
  hardBlockedUntil: {},
  stats: {
    todayViolations: 0,
    lastViolationDate: '',
    currentStreakHours: 0,
    lastActiveDate: '',
  },
}

export async function getStorage(): Promise<StorageSchema> {
  return new Promise((resolve) => {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
      resolve((result[STORAGE_KEY] ?? { ...defaultStorage }) as StorageSchema)
    })
  })
}

export async function setStorage(data: Partial<StorageSchema>): Promise<void> {
  const current = await getStorage()
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: { ...current, ...data } }, resolve)
  })
}

export async function getSession(): Promise<SessionSchema> {
  return new Promise((resolve) => {
    chrome.storage.session.get(SESSION_KEY, (result) => {
      resolve((result[SESSION_KEY] ?? { challengeCompleted: {} }) as SessionSchema)
    })
  })
}

export async function setSession(data: Partial<SessionSchema>): Promise<void> {
  const current = await getSession()
  return new Promise((resolve) => {
    chrome.storage.session.set({ [SESSION_KEY]: { ...current, ...data } }, resolve)
  })
}

export async function markChallengeComplete(site: string): Promise<void> {
  const session = await getSession()
  session.challengeCompleted[site] = true
  await setSession(session)
}

export async function isChallengeComplete(site: string): Promise<boolean> {
  const session = await getSession()
  return session.challengeCompleted[site] === true
}

export async function incrementViolation(site: string): Promise<number> {
  const storage = await getStorage()
  const today = new Date().toISOString().split('T')[0]

  if (storage.stats.lastViolationDate !== today) {
    storage.stats.todayViolations = 0
    storage.stats.lastViolationDate = today
  }
  storage.stats.todayViolations += 1

  storage.violations[site] = (storage.violations[site] ?? 0) + 1
  await setStorage(storage)
  return storage.violations[site]
}

export async function getViolationCount(site: string): Promise<number> {
  const storage = await getStorage()
  return storage.violations[site] ?? 0
}

export async function isHardBlocked(site: string): Promise<boolean> {
  const storage = await getStorage()
  const until = storage.hardBlockedUntil[site] ?? 0
  if (until === 0) return false
  return Date.now() < until
}

export async function setHardBlock(site: string, durationMinutes: number): Promise<void> {
  const storage = await getStorage()
  storage.hardBlockedUntil[site] = Date.now() + durationMinutes * 60 * 1000
  await setStorage(storage)
}

export function getHardBlockDuration(difficulty: Difficulty): number {
  switch (difficulty) {
    case 'gentle': return 5
    case 'normal': return 10
    case 'rustless': return 30
  }
}

export function getMathDifficulty(tier: number): { min: number; max: number } {
  switch (tier) {
    case 1: return { min: 2, max: 9 }
    case 2: return { min: 6, max: 14 }
    default: return { min: 11, max: 25 }
  }
}

export function getCountdownDuration(difficulty: Difficulty, tier: number): number {
  const base = difficulty === 'gentle' ? 10 : difficulty === 'normal' ? 15 : 20
  return base + (tier - 1) * 5
}
