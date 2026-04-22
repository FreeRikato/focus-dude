import { useState, useEffect } from 'react'
import { getStorage, setStorage } from './utils/storage'
import type { StorageSchema } from './types'
import { Settings } from './components/Settings'
import { AddSiteModal } from './components/AddSiteModal'
import { useBlockedSites } from './hooks/useBlockedSites'

function App() {
  const [isActive, setIsActive] = useState(true)
  const [stats, setStats] = useState<StorageSchema['stats'] | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [showAddModal, setShowAddModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const { sites, addSite, removeSite } = useBlockedSites()

  useEffect(() => {
    getStorage().then((s) => {
      setIsActive(s.isActive)
      setStats(s.stats)
      setLoading(false)
    })
  }, [])

  const toggleActive = async () => {
    const next = !isActive
    setIsActive(next)
    await setStorage({ isActive: next })
  }

  if (loading) {
    return (
      <main className="w-[360px] bg-zinc-950 text-zinc-50">
        <div className="flex h-96 items-center justify-center">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-fuchsia-500 border-t-transparent" />
        </div>
      </main>
    )
  }

  if (showSettings) {
    return (
      <main className="w-[360px] bg-zinc-950 text-zinc-50">
        <Settings onClose={() => setShowSettings(false)} />
      </main>
    )
  }

  return (
    <main className="w-[360px] bg-zinc-950 text-zinc-50">
      {/* Header */}
      <section className="space-y-5 p-5">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium uppercase tracking-[0.28em] text-fuchsia-300">
              Focus Bitch
            </p>
            <h1 className="text-2xl font-semibold tracking-tight">
              {isActive ? 'Protecting your focus' : 'Protection paused'}
            </h1>
            <p className="text-sm leading-6 text-zinc-400">
              {isActive
                ? 'Distracting sites will trigger a challenge.'
                : 'Add sites and activate to start blocking.'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowSettings(true)}
            className="mt-1 rounded-lg p-2 text-zinc-500 transition-colors hover:bg-zinc-900 hover:text-zinc-300"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
            </svg>
          </button>
        </div>

        {/* Toggle */}
        <div className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900 px-5 py-4">
          <div>
            <p className="text-sm font-semibold text-zinc-100">
              {isActive ? 'Active' : 'Paused'}
            </p>
            <p className="mt-0.5 text-xs text-zinc-500">
              {isActive ? 'Blocking distracting sites' : 'Blocking is disabled'}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleActive}
            className={`relative h-8 w-[52px] rounded-full transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 ${
              isActive
                ? 'bg-fuchsia-600 shadow-[0_0_16px_rgba(168,85,247,0.5)]'
                : 'bg-zinc-700'
            }`}
            aria-label={isActive ? 'Disable blocking' : 'Enable blocking'}
          >
            <span
              className={`absolute top-1 block h-6 w-6 rounded-full bg-white shadow-lg transition-all duration-300 ${
                isActive ? 'left-[26px]' : 'left-1'
              }`}
            >
              {isActive && (
                <span className="absolute inset-0 animate-pulse rounded-full bg-fuchsia-400 opacity-30" />
              )}
            </span>
          </button>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 text-center">
              <p className="text-2xl font-bold text-fuchsia-400">{stats.todayViolations}</p>
              <p className="mt-0.5 text-xs text-zinc-500">violations today</p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 text-center">
              <p className="text-2xl font-bold text-yellow-400">{stats.currentStreakHours}</p>
              <p className="mt-0.5 text-xs text-zinc-500">hour streak</p>
            </div>
          </div>
        )}

        {/* Blocked Sites */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
              Blocked Sites ({sites.length})
            </p>
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1 text-xs text-fuchsia-400 hover:text-fuchsia-300"
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add
            </button>
          </div>

          {sites.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-950 py-6 text-center">
              <p className="text-sm text-zinc-600">No sites blocked yet.</p>
              <p className="mt-1 text-xs text-zinc-700">
                Add distracting sites to protect your focus.
              </p>
            </div>
          ) : (
            <div className="max-h-36 space-y-1.5 overflow-y-auto">
              {sites.map((site) => (
                <div
                  key={site}
                  className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                    </svg>
                    <span className="text-sm text-zinc-300">{site}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeSite(site)}
                    className="rounded p-1 text-zinc-600 transition-colors hover:bg-zinc-800 hover:text-zinc-400"
                  >
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-zinc-700">
          Built for people who need to get things done.
        </p>
      </section>

      {showAddModal && (
        <AddSiteModal
          onClose={() => setShowAddModal(false)}
          onAdd={addSite}
        />
      )}
    </main>
  )
}

export default App
