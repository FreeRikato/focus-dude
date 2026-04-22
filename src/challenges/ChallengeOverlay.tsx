import { TaskRouter } from './TaskRouter'
import type { Difficulty, TaskConfig } from '../types'

interface Props {
  site: string
  tier: number
  task: TaskConfig
  difficulty: Difficulty
  onComplete: () => void
}

export function ChallengeOverlay({ site, tier, task, difficulty, onComplete }: Props) {

  const tierLabel: Record<number, string> = {
    1: 'Gentle reminder',
    2: 'Focus check',
    3: 'Intent question',
    4: 'Final warning',
  }

  const categoryColor: Record<string, string> = {
    'micro-friction': 'bg-yellow-400',
    'focus-reset': 'bg-blue-400',
    intent: 'bg-green-400',
    delay: 'bg-purple-400',
  }

  return (
    <div className="flex h-screen w-screen flex-col bg-zinc-950 text-zinc-100">
      <header className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            {tierLabel[tier] ?? 'Reminder'}
          </p>
          <h1 className="text-lg font-semibold">
            You are visiting{' '}
            <span className="text-fuchsia-400">{site}</span>
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 animate-pulse rounded-full bg-fuchsia-500" />
          <span className="text-xs text-zinc-500">Focus Bitch</span>
        </div>
      </header>

      <div className="flex flex-1 flex-col">
        <div className="flex justify-center pt-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs font-medium text-zinc-400">
            <span
              className={`h-1.5 w-1.5 rounded-full ${categoryColor[task.category] ?? 'bg-zinc-400'}`}
            />
            {task.category.replace('-', ' ')}
          </span>
        </div>

        <div className="flex flex-1 items-center justify-center">
          <TaskRouter
            task={task}
            tier={tier}
            site={site}
            difficulty={difficulty}
            onComplete={onComplete}
          />
        </div>
      </div>
    </div>
  )
}
