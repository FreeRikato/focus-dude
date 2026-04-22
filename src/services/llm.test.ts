import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LLMSettings } from "../types";
import { generateIntentQuestion, testLLMConnection } from "./llm";

// MiniMax real integration settings (reads from .env via Vite)
// Rename your .env key to VITE_MINIMAX_API_KEY for Vite to expose it
const minimaxSettings: LLMSettings = {
	provider: "minimax",
	modelName: "MiniMax-M2.7",
	baseUrl: "https://api.minimax.io/v1",
	apiKey: import.meta.env.VITE_MINIMAX_API_KEY ?? "",
};

describe("LLM Integration", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe("testLLMConnection", () => {
		it("should successfully connect to MiniMax API with valid credentials", async () => {
			if (!minimaxSettings.apiKey) {
				// Skip if no API key is configured — common in CI without .env
				console.warn(
					"[Test] Skipping integration test — no VITE_MINIMAX_API_KEY found in .env",
				);
				return;
			}
			const result = await testLLMConnection(minimaxSettings);
			expect(result.success).toBe(true);
			expect(result.message).toContain("Connected!");
		}, 30000);

		it("should return false when API key is missing", async () => {
			const settings: LLMSettings = {
				provider: "minimax",
				modelName: "MiniMax-M2.7",
				baseUrl: "https://api.minimax.io/v1",
				apiKey: "",
			};
			const result = await testLLMConnection(settings);
			expect(result.success).toBe(false);
			expect(result.message).toBe("Missing API key or model name.");
		});

		it("should return false when model name is missing", async () => {
			const settings: LLMSettings = {
				provider: "minimax",
				modelName: "",
				baseUrl: "https://api.minimax.io/v1",
				apiKey: "some-key",
			};
			const result = await testLLMConnection(settings);
			expect(result.success).toBe(false);
			expect(result.message).toBe("Missing API key or model name.");
		});

		it("should return false when baseUrl is missing (falls back to OpenAI, which rejects fake key)", async () => {
			const settings: LLMSettings = {
				provider: "minimax",
				modelName: "MiniMax-M2.7",
				baseUrl: "",
				apiKey: "some-key",
			};
			const result = await testLLMConnection(settings);
			expect(result.success).toBe(false);
			expect(result.message).not.toBe("");
		});
	});

	describe("generateIntentQuestion", () => {
		it("should return error when API key is missing", async () => {
			const settings: LLMSettings = {
				provider: "minimax",
				modelName: "MiniMax-M2.7",
				baseUrl: "https://api.minimax.io/v1",
				apiKey: "",
			};
			const result = await generateIntentQuestion("youtube.com", 3, settings);
			expect(result.error).toBe("Missing API key or model name in settings.");
			expect(result.question).toBe("");
		});

		it("should return error when model name is missing", async () => {
			const settings: LLMSettings = {
				provider: "minimax",
				modelName: "",
				baseUrl: "https://api.minimax.io/v1",
				apiKey: "some-key",
			};
			const result = await generateIntentQuestion("youtube.com", 3, settings);
			expect(result.error).toBe("Missing API key or model name in settings.");
		});

		it("should generate a question when connected to MiniMax", async () => {
			if (!minimaxSettings.apiKey) {
				console.warn(
					"[Test] Skipping integration test — no VITE_MINIMAX_API_KEY found in .env",
				);
				return;
			}
			const result = await generateIntentQuestion(
				"youtube.com",
				3,
				minimaxSettings,
			);
			expect(result.error).toBeUndefined();
			expect(result.question.length).toBeGreaterThan(0);
			expect(result.question.length).toBeLessThan(200);
		}, 30000);
	});
});
