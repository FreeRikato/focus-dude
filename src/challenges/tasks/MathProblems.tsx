import { useState, useRef, useEffect } from 'react'
import { generateMathProblem } from '../../utils/taskPool'
import type { Difficulty } from '../../types'
import { getMathDifficulty } from '../../utils/storage'

interface Props {
  onComplete: () => void
  tier: number
  difficulty: Difficulty
}

interface Problem {
  a: number
  b: number
  answer: string
}

export function MathProblems({ onComplete, tier }: Props) {
  const { min, max } = getMathDifficulty(Math.min(tier, 3))
  const [problems] = useState<Problem[]>(() =>
    Array.from({ length: 3 }, () => {
      const p = generateMathProblem(min, max)
      return { ...p, answer: '' }
    })
  )
  const [current, setCurrent] = useState(0)
  const [wrong, setWrong] = useState(false)
  const inputRefs = useRef<(HTMLInputElement | null)[]>([])

  useEffect(() => {
    inputRefs.current[current]?.focus()
  }, [current])

  const checkAnswer = (problem: Problem, val: string) => {
    if (val === String(problem.a * problem.b)) {
      const next = current + 1
      setCurrent(next)
      if (next >= 3) {
        onComplete()
      }
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, problem: Problem) => {
    const val = e.target.value
    if (wrong) return
    const last = val[val.length - 1]
    if (!/^\d*$/.test(last)) {
      e.target.value = val.replace(/\D/g, '')
      return
    }
    checkAnswer(problem, val)
  }

  const handleKeyDown = (e: React.KeyboardEvent, problem: Problem) => {
    if (e.key === 'Enter') {
      const input = e.currentTarget as HTMLInputElement
      checkAnswer(problem, input.value)
      if (input.value !== String(problem.a * problem.b)) {
        setWrong(true)
        input.value = ''
        setTimeout(() => {
          setWrong(false)
          input.focus()
        }, 400)
      }
    }
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-8 px-8">
      <div className="text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
          Focus Reset
        </p>
        <p className="mt-2 text-lg font-medium text-zinc-300">
          Solve 3 multiplication problems.
          <br />
          Press Enter to check each answer.
        </p>
      </div>

      <div className="flex w-full max-w-lg flex-col gap-4">
        {problems.map((problem, i) => {
          const done = i < current
          return (
            <div
              key={i}
              className={`flex items-center gap-4 rounded-xl border px-5 py-4 transition-colors ${
                done
                  ? 'border-green-700 bg-green-950'
                  : wrong
                    ? 'border-red-700 bg-red-950'
                    : i === current
                      ? 'border-fuchsia-700 bg-zinc-900'
                      : 'border-zinc-800 bg-zinc-950'
              }`}
            >
              <span className="min-w-16 text-right font-mono text-2xl text-zinc-300">
                {problem.a} × {problem.b}
              </span>
              <span className="text-2xl text-zinc-600">=</span>
              <input
                ref={(el) => { inputRefs.current[i] = el }}
                type="text"
                disabled={done || i !== current}
                onChange={(e) => handleChange(e, problem)}
                onKeyDown={(e) => handleKeyDown(e, problem)}
                className="w-24 bg-transparent font-mono text-2xl text-zinc-100 outline-none disabled:text-green-400"
                placeholder={i === current ? '?' : ''}
                autoComplete="off"
                inputMode="numeric"
              />
              {done && (
                <span className="ml-auto text-green-400">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </span>
              )}
            </div>
          )
        })}
      </div>

      <p className="text-xs text-zinc-600">
        {current}/3 solved
      </p>
    </div>
  )
}
