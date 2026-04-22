// Focus Bitch — Background Service Worker (ES Module, Manifest V3)

const STORAGE_KEY = "focusBitch";
const SESSION_KEY = "focusBitchSession";

let cachedStorage = null;

const defaultStorage = {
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
	llmSettings: {
		provider: "",
		modelName: "",
		baseUrl: "",
		apiKey: "",
	},
};

function getStorage() {
	return new Promise((resolve) => {
		chrome.storage.local.get(STORAGE_KEY, (result) => {
			const data = result[STORAGE_KEY] ?? { ...defaultStorage };
			cachedStorage = data;
			resolve(data);
		});
	});
}

function _getCachedStorage() {
	return cachedStorage ?? { ...defaultStorage };
}

function setStorage(data) {
	return new Promise((resolve) => {
		getStorage().then((current) => {
			const merged = { ...current, ...data };
			cachedStorage = merged;
			chrome.storage.local.set({ [STORAGE_KEY]: merged }, resolve);
		});
	});
}

function getSession() {
	return new Promise((resolve) => {
		chrome.storage.session.get(SESSION_KEY, (result) => {
			resolve(result[SESSION_KEY] ?? { challengeCompleted: {} });
		});
	});
}

function markChallengeComplete(site) {
	return new Promise((resolve) => {
		getSession().then((session) => {
			session.challengeCompleted[site] = true;
			chrome.storage.session.set({ [SESSION_KEY]: session }, resolve);
		});
	});
}

function extractHostname(url) {
	try {
		const u = new URL(url.startsWith("http") ? url : `https://${url}`);
		return u.hostname.replace(/^www\./, "");
	} catch {
		return url.replace(/^www\./, "").toLowerCase();
	}
}

function isBlockedSite(url, blockedList) {
	const hostname = extractHostname(url);
	return blockedList.some((site) => {
		const clean = site.replace(/^www\./, "").toLowerCase();
		return (
			hostname === clean ||
			hostname.endsWith(`.${clean}`) ||
			clean.endsWith(`.${hostname}`)
		);
	});
}

function getHardBlockDuration(difficulty) {
	switch (difficulty) {
		case "gentle":
			return 5;
		case "normal":
			return 10;
		case "rustless":
			return 30;
		default:
			return 10;
	}
}

function getChallengeUrl(site, violations, tier, difficulty) {
	const extId = chrome.runtime.id;
	const base = `chrome-extension://${extId}/challenge.html`;
	const { id: taskId, category } = pickTaskId(tier);
	const params = new URLSearchParams({
		site,
		violations: String(violations),
		tier: String(tier),
		difficulty,
		taskId,
		category,
	});
	return `${base}?${params.toString()}`;
}

function pickTaskId(tier) {
	if (tier <= 2) {
		const pool = [
			{ id: "type-sentence", category: "micro-friction", weight: 20 },
			{ id: "number-sequence", category: "micro-friction", weight: 20 },
			{ id: "math-problems", category: "focus-reset", weight: 15 },
			{ id: "stroop-effect", category: "focus-reset", weight: 15 },
		];
		const totalWeight = pool.reduce((s, t) => s + t.weight, 0);
		let rand = Math.random() * totalWeight;
		for (const t of pool) {
			rand -= t.weight;
			if (rand <= 0) return t;
		}
		return pool[pool.length - 1];
	}
	// Tier 3+: include intent tasks (both static and AI-generated)
	const pool = [
		{ id: "type-sentence", category: "micro-friction", weight: 20 },
		{ id: "number-sequence", category: "micro-friction", weight: 20 },
		{ id: "math-problems", category: "focus-reset", weight: 15 },
		{ id: "stroop-effect", category: "focus-reset", weight: 15 },
		{ id: "intent-question", category: "intent", weight: 10 },
		{ id: "ai-intent-question", category: "intent", weight: 10 },
		{ id: "breathing-timer", category: "delay", weight: 5 },
		{ id: "countdown-delay", category: "delay", weight: 5 },
	];
	const totalWeight = pool.reduce((s, t) => s + t.weight, 0);
	let rand = Math.random() * totalWeight;
	for (const t of pool) {
		rand -= t.weight;
		if (rand <= 0) return t;
	}
	return pool[pool.length - 1];
}

async function checkAndHandleNavigation(url, tabId) {
	const storage = await getStorage();

	// Respect the active toggle
	if (!storage.isActive) {
		console.log(`[FocusBitch] Extension inactive, skipping: ${url}`);
		return;
	}

	if (!isBlockedSite(url, storage.blockedSites)) {
		console.log(`[FocusBitch] Not a blocked site: ${url}`);
		return;
	}

	const hostname = extractHostname(url);
	console.log(`[FocusBitch] Blocked site detected: ${hostname}`);

	// Hard block: if within the block window, redirect to challenge (tier 4)
	const until = storage.hardBlockedUntil[hostname] ?? 0;
	if (until > 0 && Date.now() < until) {
		console.log(
			`[FocusBitch] Hard block active for ${hostname} until ${new Date(until).toISOString()}`,
		);
		chrome.tabs
			.update(tabId, {
				url: getChallengeUrl(hostname, 0, 4, storage.difficulty),
			})
			.catch(() => {});
		return;
	}

	// No session bypass — every navigation to a blocked site triggers the challenge
	storage.violations[hostname] = (storage.violations[hostname] ?? 0) + 1;
	const violations = storage.violations[hostname];
	await setStorage({ violations: storage.violations });
	console.log(`[FocusBitch] Violations for ${hostname}: ${violations}`);

	const today = new Date().toISOString().split("T")[0];
	if (storage.stats.lastViolationDate !== today) {
		storage.stats.todayViolations = 0;
		storage.stats.lastViolationDate = today;
	}
	storage.stats.todayViolations += 1;
	await setStorage({
		stats: {
			...storage.stats,
			todayViolations: storage.stats.todayViolations,
			lastViolationDate: storage.stats.lastViolationDate,
		},
	});

	// Tier 4+: hard block for N minutes
	if (violations >= 4) {
		const duration = getHardBlockDuration(storage.difficulty);
		storage.hardBlockedUntil[hostname] = Date.now() + duration * 60 * 1000;
		await setStorage({ hardBlockedUntil: storage.hardBlockedUntil });
		const challengeUrl = getChallengeUrl(
			hostname,
			violations,
			4,
			storage.difficulty,
		);
		console.log(`[FocusBitch] Tier 4 — opening challenge: ${challengeUrl}`);
		chrome.tabs
			.update(tabId, {
				url: challengeUrl,
			})
			.catch(() => {});
		return;
	}

	const tier = Math.min(violations, 3);
	const { id: taskId, category } = pickTaskId(tier);
	const challengeUrl = getChallengeUrl(
		hostname,
		violations,
		tier,
		storage.difficulty,
	);
	console.log(
		`[FocusBitch] Tier ${tier} — violations=${violations} — task=${taskId} (${category}) — URL: ${challengeUrl}`,
	);
	chrome.tabs
		.update(tabId, {
			url: challengeUrl,
		})
		.catch(() => {});
}

// Re-read storage whenever it changes (handles popup toggle, etc.)
chrome.storage.onChanged.addListener((changes) => {
	if (changes[STORAGE_KEY]) {
		cachedStorage = changes[STORAGE_KEY].newValue;
	}
});

chrome.runtime.onInstalled.addListener(() => {
	console.log("Focus Bitch installed");
});

chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
	if (details.frameId !== 0) return; // only main frame
	await checkAndHandleNavigation(details.url, details.tabId);
});

chrome.tabs.onActivated.addListener(async (activeInfo) => {
	try {
		const tab = await chrome.tabs.get(activeInfo.tabId);
		if (!tab.url || tab.id === undefined) return;
		await checkAndHandleNavigation(tab.url, tab.id);
	} catch {
		// Tab may not be accessible
	}
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
	if (changeInfo.status !== "complete" || !tab.url) return;
	await checkAndHandleNavigation(tab.url, tabId);
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
	if (message.type === "CHALLENGE_COMPLETE") {
		markChallengeComplete(message.site).then(() => {
			sendResponse({ ok: true });
		});
		return true;
	}
	return false;
});
