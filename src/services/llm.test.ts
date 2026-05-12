import { beforeEach, describe, expect, it, vi } from "vitest";
import { ChatOpenAI } from "@langchain/openai";
import type { LLMSettings } from "../types";
import { generateIntentQuestion, testLLMConnection } from "./llm";

// Mock response for AI models
const mockAIMessage = {
	content: "Mocked question response?",
};

// Mock configuration - can be set to throw errors for testing error handling
let mockShouldError = false;
let mockErrorMessage = "Mock API error";

// Mock the ChatOpenAI class from @langchain/openai
vi.mock("@langchain/openai", () => {
	class MockChatOpenAI {
		constructor() {
			// No-op constructor
		}
		invoke() {
			if (mockShouldError) {
				return Promise.reject(new Error(mockErrorMessage));
			}
			return Promise.resolve(mockAIMessage);
		}
	}
	return { ChatOpenAI: MockChatOpenAI };
});

// MiniMax settings with mock API key for testing
const minimaxSettings: LLMSettings = {
	provider: "minimax",
	modelName: "MiniMax-M2.7",
	baseUrl: "https://api.minimax.io/v1",
	apiKey: "mock-minimax-api-key-for-testing",
};

describe("LLM Integration", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	describe("testLLMConnection", () => {
		it("should successfully connect to MiniMax API with valid credentials", async () => {
			const result = await testLLMConnection(minimaxSettings);
			expect(result.success).toBe(true);
			expect(result.message).toContain("Connected!");
		});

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
			// Simulate API failure when baseUrl is missing (falls back to OpenAI)
			mockShouldError = true;
			mockErrorMessage = "401 Unauthorized: Invalid API key";
			try {
				const settings: LLMSettings = {
					provider: "minimax",
					modelName: "MiniMax-M2.7",
					baseUrl: "",
					apiKey: "some-key",
				};
				const result = await testLLMConnection(settings);
				expect(result.success).toBe(false);
				expect(result.message).not.toBe("");
			} finally {
				mockShouldError = false;
			}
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
			const result = await generateIntentQuestion(
				"youtube.com",
				3,
				minimaxSettings,
			);
			expect(result.error).toBeUndefined();
			expect(result.question.length).toBeGreaterThan(0);
			expect(result.question.length).toBeLessThan(200);
		});
	});
});
