import { vi } from "vitest";

// Mock Chrome extension APIs
vi.stubGlobal("chrome", {
	runtime: {
		id: "mock-extension-id",
		getURL: (path: string) => `chrome-extension://mock-extension-id/${path}`,
		sendMessage: vi.fn(),
		onMessage: {
			addListener: vi.fn(),
			removeListener: vi.fn(),
		},
	},
	storage: {
		local: {
			get: vi.fn().mockResolvedValue({}),
			set: vi.fn().mockResolvedValue(undefined),
			remove: vi.fn().mockResolvedValue(undefined),
		},
		sync: {
			get: vi.fn().mockResolvedValue({}),
			set: vi.fn().mockResolvedValue(undefined),
		},
	},
	tabs: {
		query: vi.fn().mockResolvedValue([]),
		create: vi.fn(),
		remove: vi.fn(),
	},
	notifications: {
		create: vi.fn(),
		clear: vi.fn(),
	},
});
