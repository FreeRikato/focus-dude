import { useState } from 'react'

function App() {
  const [color, setColor] = useState('#7c3aed')
  const [status, setStatus] = useState('Pick a color, then apply it to this tab.')

  async function applyColor() {
    if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.scripting) {
      setStatus('Chrome extension APIs are only available from the loaded extension.')
      return
    }

    try {
      const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true })

      if (!activeTab?.id) {
        setStatus('No active tab was found.')
        return
      }

      await chrome.scripting.executeScript({
        target: { tabId: activeTab.id },
        args: [color],
        func: (nextColor: string) => {
          if (document.body) {
            document.body.style.backgroundColor = nextColor
          }
        },
      })

      setStatus(`Applied ${color} to the current page.`)
    } catch {
      setStatus('Chrome blocked this page. Try a normal website tab instead.')
    }
  }

  return (
    <main className="w-[360px] bg-zinc-950 text-zinc-50">
      <section className="space-y-5 p-5">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-fuchsia-300">
            Page color tool
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">Focus Bitch</h1>
          <p className="text-sm leading-6 text-zinc-400">
            Pick a color and push it straight into the page you are viewing.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 shadow-[0_18px_60px_-28px_rgba(168,85,247,0.7)]">
          <div className="flex items-center gap-4">
            <label className="relative block h-16 w-16 overflow-hidden rounded-2xl border border-white/15 bg-black/30">
              <span className="sr-only">Choose page color</span>
              <input
                type="color"
                value={color}
                onChange={(event) => setColor(event.target.value)}
                className="h-full w-full cursor-pointer border-0 bg-transparent p-0"
              />
            </label>

            <div className="min-w-0 flex-1">
              <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">Selected</p>
              <p className="mt-1 font-mono text-lg text-zinc-100">{color}</p>
              <div className="mt-3 h-3 rounded-full bg-white/10">
                <div
                  className="h-full rounded-full"
                  style={{ backgroundColor: color }}
                />
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={applyColor}
          className="w-full rounded-2xl bg-fuchsia-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-fuchsia-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fuchsia-300"
        >
          Apply to active tab
        </button>

        <p className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm leading-6 text-zinc-300">
          {status}
        </p>
      </section>
    </main>
  )
}

export default App
