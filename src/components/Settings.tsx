import { useState, useEffect } from 'react'
import { getStorage, setStorage } from '../utils/storage'
import type { Difficulty } from '../types'
import { AddSiteModal } from './AddSiteModal'
import { useBlockedSites } from '../hooks/useBlockedSites'

interface Props {
  onClose: () => void
}

export function Settings({ onClose }: Props) {
  const { sites, addSite, removeSite, loading } = useBlockedSites()
  const [studyGoal, setStudyGoal] = useState('')
  const [difficulty, setDifficulty] = useState<Difficulty>('normal')
  const [showAddModal, setShowAddModal] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    getStorage().then((s) => {
      setStudyGoal(s.studyGoal)
      setDifficulty(s.difficulty)
    })
  }, [])

  const handleGoalBlur = async () => {
    await setStorage({ studyGoal })
    showSaved()
  }

  const handleDifficultyChange = async (d: Difficulty) => {
    setDifficulty(d)
    await setStorage({ difficulty: d })
    showSaved()
  }

  const showSaved = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <>
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <h2 className="text-base font-semibold text-zinc-100">Settings</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5">
          {/* Study Goal */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
                Study Goal
              </label>
              {saved && (
                <span className="text-xs text-green-400">
                  <svg className="inline h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  Saved
                </span>
              )}
            </div>
            <textarea
              value={studyGoal}
              onChange={(e) => setStudyGoal(e.target.value)}
              onBlur={handleGoalBlur}
              rows={2}
              className="w-full resize-none rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 outline-none focus:border-fuchsia-500"
              placeholder="What are you working on right now?"
            />
          </section>

          {/* Difficulty */}
          <section className="space-y-3">
            <label className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
              Difficulty
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['gentle', 'normal', 'rustless'] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => handleDifficultyChange(d)}
                  className={`rounded-xl border py-2.5 text-xs font-semibold capitalize transition-all ${
                    difficulty === d
                      ? d === 'gentle'
                        ? 'border-green-600 bg-green-950 text-green-400'
                        : d === 'normal'
                          ? 'border-yellow-600 bg-yellow-950 text-yellow-400'
                          : 'border-red-700 bg-red-950 text-red-400'
                      : 'border-zinc-700 bg-zinc-900 text-zinc-400 hover:border-zinc-600'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
            <p className="text-xs text-zinc-600">
              {difficulty === 'gentle'
                ? 'Short delays, easy tasks, 5-min blocks'
                : difficulty === 'normal'
                  ? 'Balanced friction, 10-min blocks'
                  : 'Longest delays, hardest tasks, 30-min blocks'}
            </p>
          </section>

          {/* Blocked Sites */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
                Blocked Sites
              </label>
              <button
                type="button"
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-1 text-xs text-fuchsia-400 hover:text-fuchsia-300"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Add
              </button>
            </div>

            {loading ? (
              <div className="space-y-2">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-10 animate-pulse rounded-xl bg-zinc-900" />
                ))}
              </div>
            ) : sites.length === 0 ? (
              <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950 py-6 text-center">
                <p className="text-sm text-zinc-600">No sites blocked yet.</p>
                <p className="mt-1 text-xs text-zinc-700">
                  Add distracting sites you want to block.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {sites.map((site) => (
                  <div
                    key={site}
                    className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3"
                  >
                    <div className="flex items-center gap-2">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f87171" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
                      </svg>
                      <span className="text-sm text-zinc-200">{site}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSite(site)}
                      className="rounded-lg p-1 text-zinc-600 transition-colors hover:bg-zinc-800 hover:text-zinc-400"
                    >
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {showAddModal && (
        <AddSiteModal
          onClose={() => setShowAddModal(false)}
          onAdd={addSite}
        />
      )}
    </>
  )
}
