import { ChatOpenAI } from "@langchain/openai";
import type { LLMSettings } from "../types";

function createModel(settings: LLMSettings): ChatOpenAI {
	return new ChatOpenAI({
		model: settings.modelName,
		apiKey: settings.apiKey,
		temperature: 0.8,
		maxRetries: 2,
		streamUsage: false,
		configuration: settings.baseUrl ? { baseURL: settings.baseUrl } : undefined,
	});
}

function extractText(content: unknown): string {
	let text: string;
	if (typeof content === "string") {
		text = content;
	} else if (Array.isArray(content)) {
		text = content
			.map((c) =>
				"text" in (c as Record<string, unknown>)
					? String((c as Record<string, unknown>).text)
					: "",
			)
			.join("");
	} else {
		return "";
	}
	// MiniMax wraps reasoning in <think>...</think> tags — extract only the final answer
	const thinkClose = "</think>";
	const idx = text.lastIndexOf(thinkClose);
	if (idx !== -1) {
		return text.slice(idx + thinkClose.length).trim();
	}
	return text.trim();
}

export async function generateIntentQuestion(
	site: string,
	violations: number,
	settings: LLMSettings,
): Promise<{ question: string; error?: string }> {
	if (!settings.apiKey || !settings.modelName) {
		return {
			question: "",
			error: "Missing API key or model name in settings.",
		};
	}

	const model = createModel(settings);

	const prompt =
		`You are a thoughtful, non-judgmental digital wellness assistant helping someone reflect on their browsing habits.

A user has visited "${site}" for the ${violations}th time while trying to stay focused. You need to generate a single, personalized question that helps them reflect on their intent.

Guidelines:
- The question should be specific to the site they're visiting (e.g., for YouTube ask about what video they were looking for, for Twitter/X ask about what they were hoping to find)
- Be empathetic and curious, not preachy or guilt-inducing
- Keep it to one question, short and direct (under 80 characters)
- Make it feel like a genuine conversation, not a lecture
- Vary the angle: sometimes ask about what they were hoping to find, sometimes about how they're feeling, sometimes about their actual goal

Return ONLY the question, no quotes, no explanation, just the question text.
Example outputs:
- "What video were you hoping to find just now?"
- "Is there something specific you came here for today?"
- "Is this site helping you right now, or just pulling you away?"
- "What would you regret missing if you spent 30 more minutes here?"

User's site: "${site}" (${violations}th visit)
Your question:`.trim();

	try {
		const response = await model.invoke([{ role: "user", content: prompt }]);
		const result = extractText(response?.content).trim();
		if (!result) {
			return { question: "", error: "Model returned an empty response." };
		}
		return { question: result };
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		console.error("[Focus Bitch] LLM error:", message);
		return { question: "", error: message };
	}
}

export async function testLLMConnection(
	settings: LLMSettings,
): Promise<{ success: boolean; message: string }> {
	if (!settings.apiKey || !settings.modelName) {
		return { success: false, message: "Missing API key or model name." };
	}

	const model = createModel(settings);

	try {
		const response = await model.invoke([
			{ role: "user", content: "Respond with exactly one word: ok" },
		]);
		const text = extractText(response?.content).trim();
		if (!text) {
			return { success: false, message: "Model returned empty response." };
		}
		return { success: true, message: `Connected! Model responded: "${text}"` };
	} catch (err) {
		const message = err instanceof Error ? err.message : String(err);
		console.error("[Focus Bitch] LLM test error:", message);
		return { success: false, message };
	}
}
