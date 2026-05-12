export type Difficulty = "gentle" | "normal" | "rustless";

export interface LLMSettings {
	provider: string;
	modelName: string;
	baseUrl: string;
	apiKey: string;
	encryptedApiKey?: string | null;
}

export interface StorageSchema {
	blockedSites: string[];
	studyGoal: string;
	isActive: boolean;
	difficulty: Difficulty;
	violations: Record<string, number>;
	hardBlockedUntil: Record<string, number>;
	stats: {
		todayViolations: number;
		lastViolationDate: string;
		currentStreakHours: number;
		lastActiveDate: string;
	};
	llmSettings: LLMSettings;
}

export interface SessionSchema {
	challengeCompleted: Record<string, boolean>;
}

export type TaskCategory =
	| "micro-friction"
	| "focus-reset"
	| "intent"
	| "delay";

export interface TaskConfig {
	id: string;
	category: TaskCategory;
	weight: number;
}

export interface ChallengeParams {
	site: string;
	violations: number;
	tier: number;
}
