import type { Difficulty, TaskConfig } from "../types";
import { AIIntentQuestion } from "./tasks/AIIntentQuestion";
import { BreathingTimer } from "./tasks/BreathingTimer";
import { CountdownDelay } from "./tasks/CountdownDelay";
import { IntentQuestion } from "./tasks/IntentQuestion";
import { MathProblems } from "./tasks/MathProblems";
import { NumberSequence } from "./tasks/NumberSequence";
import { StroopEffect } from "./tasks/StroopEffect";
import { TypeSentence } from "./tasks/TypeSentence";

interface Props {
	task: TaskConfig;
	tier: number;
	site: string;
	violations?: number;
	difficulty: Difficulty;
	onComplete: () => void;
}

export function TaskRouter({
	task,
	tier,
	site,
	violations = 1,
	difficulty,
	onComplete,
}: Props) {
	const taskProps = { onComplete };

	switch (task.id) {
		case "type-sentence":
			return <TypeSentence {...taskProps} />;
		case "number-sequence":
			return <NumberSequence {...taskProps} />;
		case "math-problems":
			return (
				<MathProblems {...taskProps} tier={tier} difficulty={difficulty} />
			);
		case "stroop-effect":
			return <StroopEffect {...taskProps} />;
		case "intent-question":
			return <IntentQuestion site={site} onComplete={onComplete} />;
		case "ai-intent-question":
			return (
				<AIIntentQuestion
					site={site}
					violations={violations}
					onComplete={onComplete}
				/>
			);
		case "breathing-timer":
			return <BreathingTimer {...taskProps} />;
		case "countdown-delay":
			return (
				<CountdownDelay {...taskProps} tier={tier} difficulty={difficulty} />
			);
		default:
			return <TypeSentence {...taskProps} />;
	}
}
