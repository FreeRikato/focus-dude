import type { Difficulty, TaskConfig } from '../types'
import { TypeSentence } from './tasks/TypeSentence'
import { NumberSequence } from './tasks/NumberSequence'
import { MathProblems } from './tasks/MathProblems'
import { StroopEffect } from './tasks/StroopEffect'
import { IntentQuestion } from './tasks/IntentQuestion'
import { BreathingTimer } from './tasks/BreathingTimer'
import { CountdownDelay } from './tasks/CountdownDelay'

interface Props {
  task: TaskConfig
  tier: number
  site: string
  difficulty: Difficulty
  onComplete: () => void
}

export function TaskRouter({ task, tier, site, difficulty, onComplete }: Props) {
  const taskProps = { onComplete }

  switch (task.id) {
    case 'type-sentence':
      return <TypeSentence {...taskProps} />
    case 'number-sequence':
      return <NumberSequence {...taskProps} />
    case 'math-problems':
      return <MathProblems {...taskProps} tier={tier} difficulty={difficulty} />
    case 'stroop-effect':
      return <StroopEffect {...taskProps} />
    case 'intent-question':
      return <IntentQuestion site={site} onComplete={onComplete} />
    case 'breathing-timer':
      return <BreathingTimer {...taskProps} />
    case 'countdown-delay':
      return <CountdownDelay {...taskProps} tier={tier} difficulty={difficulty} />
    default:
      return <TypeSentence {...taskProps} />
  }
}
