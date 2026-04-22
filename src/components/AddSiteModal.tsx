import { useState, useRef, useEffect } from 'react'

interface Props {
  onClose: () => void
  onAdd: (site: string) => void
}

export function AddSiteModal({ onClose, onAdd }: Props) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = value
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .replace(/\/$/, '')
      .trim()
      .toLowerCase()

    if (!clean) {
      setError('Please enter a site.')
      return
    }
    if (!/^[a-z0-9.-]+$/.test(clean)) {
      setError('Enter a valid domain like youtube.com')
      return
    }
    onAdd(clean)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-zinc-100">Block a new site</h2>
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

        <form onSubmit={handleSubmit} className="mt-4">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="2" y1="12" x2="22" y2="12" />
                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
              </svg>
            </span>
            <input
              ref={inputRef}
              type="text"
              value={value}
              onChange={(e) => { setValue(e.target.value); setError('') }}
              placeholder="youtube.com"
              className={`w-full rounded-xl border bg-zinc-950 py-3 pl-10 pr-4 text-sm text-zinc-100 outline-none transition-colors ${
                error ? 'border-red-500' : 'border-zinc-700 focus:border-fuchsia-500'
              }`}
            />
          </div>

          {error && <p className="mt-2 text-xs text-red-400">{error}</p>}

          <p className="mt-3 text-xs text-zinc-600">
            Examples: youtube.com, twitter.com, reddit.com, instagram.com
          </p>

          <button
            type="submit"
            className="mt-5 w-full rounded-xl bg-fuchsia-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-fuchsia-500"
          >
            Block this site
          </button>
        </form>
      </div>
    </div>
  )
}
