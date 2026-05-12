import type {
	Difficulty,
	LLMSettings,
	SessionSchema,
	StorageSchema,
} from "../types";

const STORAGE_KEY = "focusBitch" as const;
const SESSION_KEY = "focusBitchSession" as const;

const defaultLLMSettings: LLMSettings = {
	provider: "",
	modelName: "",
	baseUrl: "",
	apiKey: "",
};

const defaultStorage: StorageSchema = {
	blockedSites: [],
	studyGoal: "",
	isActive: true,
	difficulty: "normal",
	violations: {},
	hardBlockedUntil: {},
	stats: {
		todayViolations: 0,
		lastViolationDate: "",
		currentStreakHours: 0,
		lastActiveDate: "",
	},
	llmSettings: { ...defaultLLMSettings },
};

export async function getStorage(): Promise<StorageSchema> {
	return new Promise((resolve) => {
		chrome.storage.local.get(STORAGE_KEY, (result) => {
			resolve((result[STORAGE_KEY] ?? { ...defaultStorage }) as StorageSchema);
		});
	});
}

export async function setStorage(data: Partial<StorageSchema>): Promise<void> {
	const current = await getStorage();
	return new Promise((resolve) => {
		chrome.storage.local.set(
			{ [STORAGE_KEY]: { ...current, ...data } },
			resolve,
		);
	});
}

export async function getSession(): Promise<SessionSchema> {
	return new Promise((resolve) => {
		chrome.storage.session.get(SESSION_KEY, (result) => {
			resolve(
				(result[SESSION_KEY] ?? { challengeCompleted: {} }) as SessionSchema,
			);
		});
	});
}

export async function setSession(data: Partial<SessionSchema>): Promise<void> {
	const current = await getSession();
	return new Promise((resolve) => {
		chrome.storage.session.set(
			{ [SESSION_KEY]: { ...current, ...data } },
			resolve,
		);
	});
}

export async function markChallengeComplete(site: string): Promise<void> {
	const session = await getSession();
	session.challengeCompleted[site] = true;
	await setSession(session);
}

export async function isChallengeComplete(site: string): Promise<boolean> {
	const session = await getSession();
	return session.challengeCompleted[site] === true;
}

export async function incrementViolation(site: string): Promise<number> {
	const storage = await getStorage();
	const today = new Date().toISOString().split("T")[0];

	if (storage.stats.lastViolationDate !== today) {
		storage.stats.todayViolations = 0;
		storage.stats.lastViolationDate = today;
	}
	storage.stats.todayViolations += 1;

	storage.violations[site] = (storage.violations[site] ?? 0) + 1;
	await setStorage(storage);
	return storage.violations[site];
}

export async function getViolationCount(site: string): Promise<number> {
	const storage = await getStorage();
	return storage.violations[site] ?? 0;
}

export async function isHardBlocked(site: string): Promise<boolean> {
	const storage = await getStorage();
	const until = storage.hardBlockedUntil[site] ?? 0;
	if (until === 0) return false;
	return Date.now() < until;
}

export async function setHardBlock(
	site: string,
	durationMinutes: number,
): Promise<void> {
	const storage = await getStorage();
	storage.hardBlockedUntil[site] = Date.now() + durationMinutes * 60 * 1000;
	await setStorage(storage);
}

export function getHardBlockDuration(difficulty: Difficulty): number {
	switch (difficulty) {
		case "gentle":
			return 5;
		case "normal":
			return 10;
		case "rustless":
			return 30;
	}
}

export async function getLLMSettings(): Promise<LLMSettings> {
	const storage = await getStorage();
	const stored = storage.llmSettings ?? {
		provider: "",
		modelName: "",
		baseUrl: "",
		apiKey: "",
	};

	const apiKey = await (async () => {
		// Migrate legacy unencrypted key
		if (stored.apiKey && stored.apiKey.length > 0) {
			const encrypted = await encryptApiKey(stored.apiKey);
			if (encrypted) {
				const migrated = { ...stored, apiKey: "", encryptedApiKey: encrypted };
				await setStorage({
					llmSettings: migrated as unknown as StorageSchema["llmSettings"],
				});
				return stored.apiKey;
			}
		}

		// Decrypt stored key
		if ((stored as unknown as Record<string, unknown>).encryptedApiKey) {
			const encrypted = (stored as unknown as Record<string, unknown>)
				.encryptedApiKey as string;
			return await decryptApiKey(encrypted);
		}

		return "";
	})();

	return { ...stored, apiKey };
}

export async function setLLMSettings(settings: LLMSettings): Promise<void> {
	const encrypted = await encryptApiKey(settings.apiKey);
	const stored = { ...settings, encryptedApiKey: encrypted ?? null };
	await setStorage({
		llmSettings: stored as unknown as StorageSchema["llmSettings"],
	});
}

// ─── safeStorage helpers ────────────────────────────────────────────────────

// chrome.safeStorage is not in @types/chrome — define the interface
type SafeStorageAPI = {
	isAvailable(): Promise<boolean>;
	encryptString(plaintext: string): Promise<ArrayBuffer>;
	decryptString(encryptedBuffer: ArrayBuffer): Promise<string>;
};
const safeStorage = (chrome as unknown as { safeStorage: SafeStorageAPI })
	.safeStorage;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
	const bytes = new Uint8Array(buffer);
	let binary = "";
	for (let i = 0; i < bytes.byteLength; i++) {
		binary += String.fromCharCode(bytes[i]);
	}
	return btoa(binary);
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
	const binary = atob(base64);
	const bytes = new Uint8Array(binary.length);
	for (let i = 0; i < binary.length; i++) {
		bytes[i] = binary.charCodeAt(i);
	}
	return bytes.buffer;
}

async function encryptApiKey(apiKey: string): Promise<string | null> {
	if (!apiKey) return null;
	try {
		const available = await safeStorage.isAvailable();
		if (!available) return null;
		const encrypted = await safeStorage.encryptString(apiKey);
		return arrayBufferToBase64(encrypted);
	} catch {
		return null;
	}
}

async function decryptApiKey(encryptedBase64: string): Promise<string> {
	try {
		const available = await safeStorage.isAvailable();
		if (!available) return "";
		const buffer = base64ToArrayBuffer(encryptedBase64);
		return await safeStorage.decryptString(buffer);
	} catch {
		return "";
	}
}

export function getMathDifficulty(tier: number): { min: number; max: number } {
	switch (tier) {
		case 1:
			return { min: 2, max: 9 };
		case 2:
			return { min: 6, max: 14 };
		default:
			return { min: 11, max: 25 };
	}
}

export function getCountdownDuration(
	difficulty: Difficulty,
	tier: number,
): number {
	const base = difficulty === "gentle" ? 10 : difficulty === "normal" ? 15 : 20;
	return base + (tier - 1) * 5;
}
