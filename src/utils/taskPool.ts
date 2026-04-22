import type { TaskCategory, TaskConfig } from "../types";

export const TASK_POOL: TaskConfig[] = [
	// Micro-friction (40%)
	{ id: "type-sentence", category: "micro-friction", weight: 20 },
	{ id: "number-sequence", category: "micro-friction", weight: 20 },
	// Focus reset (30%)
	{ id: "math-problems", category: "focus-reset", weight: 15 },
	{ id: "stroop-effect", category: "focus-reset", weight: 15 },
	// Intent (20%)
	{ id: "intent-question", category: "intent", weight: 10 },
	{ id: "ai-intent-question", category: "intent", weight: 10 },
	// Delay (10%)
	{ id: "breathing-timer", category: "delay", weight: 5 },
	{ id: "countdown-delay", category: "delay", weight: 5 },
];

export const SENTENCES = [
	"I am choosing to focus on what matters most right now.",
	"Discipline is choosing between what I want now and what I want most.",
	"Every moment of distraction is a choice I am making.",
	"My goals are more important than this temporary impulse.",
	"I will feel better about myself if I stay focused.",
	"Procrastination is the thief of time and dreams.",
	"I have the power to choose where I direct my attention.",
	"Small steps every day lead to big results over time.",
	"The work I avoid today becomes heavier tomorrow.",
	"Focus is a skill I am building one moment at a time.",
];

export const COLOR_PAIRS: Array<{ word: string; color: string }> = [
	{ word: "RED", color: "#ef4444" },
	{ word: "BLUE", color: "#3b82f6" },
	{ word: "GREEN", color: "#22c55e" },
	{ word: "YELLOW", color: "#eab308" },
	{ word: "PURPLE", color: "#a855f7" },
	{ word: "ORANGE", color: "#f97316" },
	{ word: "PINK", color: "#ec4899" },
	{ word: "CYAN", color: "#06b6d4" },
];

export const FEELING_OPTIONS = [
	"Bored",
	"Stressed",
	"Tired",
	"Anxious",
	"Distracted",
	"Curious",
];

export function pickRandomSentence(): string {
	return SENTENCES[Math.floor(Math.random() * SENTENCES.length)];
}

export function pickRandomTask(excludeCategory?: TaskCategory): TaskConfig {
	const pool = excludeCategory
		? TASK_POOL.filter((t) => t.category !== excludeCategory)
		: TASK_POOL;

	const totalWeight = pool.reduce((sum, t) => sum + t.weight, 0);
	let rand = Math.random() * totalWeight;

	for (const task of pool) {
		rand -= task.weight;
		if (rand <= 0) return task;
	}
	return pool[pool.length - 1];
}

export function pickTaskForTier(tier: number): TaskConfig {
	// Tier 1-2: weighted toward micro-friction and focus-reset
	// Tier 3+: weighted toward intent and delay
	if (tier <= 2) {
		const pool = TASK_POOL.filter(
			(t) => t.category === "micro-friction" || t.category === "focus-reset",
		);
		const totalWeight = pool.reduce((sum, t) => sum + t.weight, 0);
		let rand = Math.random() * totalWeight;
		for (const task of pool) {
			rand -= task.weight;
			if (rand <= 0) return task;
		}
		return pool[pool.length - 1];
	}
	return pickRandomTask();
}

export function generateMathProblem(
	min: number,
	max: number,
): { a: number; b: number } {
	const a = Math.floor(Math.random() * (max - min + 1)) + min;
	const b = Math.floor(Math.random() * (max - min + 1)) + min;
	return { a, b };
}

export function shuffleArray<T>(arr: T[]): T[] {
	const result = [...arr];
	for (let i = result.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[result[i], result[j]] = [result[j], result[i]];
	}
	return result;
}
