import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useBlockedSites } from "../hooks/useBlockedSites";
import { testLLMConnection } from "../services/llm";
import type { Difficulty, LLMSettings } from "../types";
import {
	getLLMSettings,
	getStorage,
	setLLMSettings,
	setStorage,
} from "../utils/storage";
import { AddSiteModal } from "./AddSiteModal";

export function OptionsPage() {
	const {
		sites,
		addSite,
		removeSite,
		loading: sitesLoading,
	} = useBlockedSites();
	const [studyGoal, setStudyGoal] = useState("");
	const [difficulty, setDifficulty] = useState<Difficulty>("normal");
	const [showAddModal, setShowAddModal] = useState(false);
	const [saved, setSaved] = useState<string | null>(null);

	// AI settings
	const [llmProvider, setLlmProvider] = useState("");
	const [llmModel, setLlmModel] = useState("");
	const [llmBaseUrl, setLlmBaseUrl] = useState("");
	const [llmApiKey, setLlmApiKey] = useState("");
	const [showApiKey, setShowApiKey] = useState(false);
	const [testStatus, setTestStatus] = useState<{
		success: boolean;
		message: string;
	} | null>(null);
	const [testing, setTesting] = useState(false);

	useEffect(() => {
		getStorage().then((s) => {
			setStudyGoal(s.studyGoal);
			setDifficulty(s.difficulty);
		});
		getLLMSettings().then((llm) => {
			setLlmProvider(llm.provider);
			setLlmModel(llm.modelName);
			setLlmBaseUrl(llm.baseUrl);
			setLlmApiKey(llm.apiKey);
		});
	}, []);

	const showSaved = (key: string) => {
		setSaved(key);
		setTimeout(() => setSaved(null), 1500);
	};

	const handleGoalBlur = async () => {
		await setStorage({ studyGoal });
		showSaved("goal");
	};

	const handleDifficultyChange = async (d: Difficulty) => {
		setDifficulty(d);
		await setStorage({ difficulty: d });
		showSaved("difficulty");
	};

	const handleLLMSave = async () => {
		const settings: LLMSettings = {
			provider: llmProvider,
			modelName: llmModel,
			baseUrl: llmBaseUrl,
			apiKey: llmApiKey,
		};
		await setLLMSettings(settings);
		showSaved("llm");
	};

	const handleLLMTest = async () => {
		setTesting(true);
		setTestStatus(null);
		const result = await testLLMConnection({
			provider: llmProvider,
			modelName: llmModel,
			baseUrl: llmBaseUrl,
			apiKey: llmApiKey,
		});
		if (result.success) {
			toast.success(result.message);
		} else {
			toast.error(result.message);
		}
		setTesting(false);
	};

	return (
		<div className="min-h-screen bg-zinc-950 text-zinc-50">
			<div className="mx-auto max-w-2xl px-6 py-8">
				{/* Header */}
				<div className="mb-8">
					<h1 className="text-2xl font-semibold text-zinc-100">Options</h1>
					<p className="mt-1 text-sm text-zinc-500">
						Configure Focus Bitch to your liking.
					</p>
				</div>

				<div className="space-y-8">
					{/* AI Settings */}
					<section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
						<div className="mb-5 flex items-center gap-2">
							<svg
								width="18"
								height="18"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								strokeWidth="2"
								className="text-fuchsia-400"
								aria-label="AI"
							>
								<path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-1v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1H2a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z" />
								<circle cx="7.5" cy="14.5" r="1.5" />
								<circle cx="16.5" cy="14.5" r="1.5" />
							</svg>
							<h2 className="text-base font-semibold text-zinc-100">
								AI Settings
							</h2>
							{saved === "llm" && (
								<span className="ml-auto text-xs text-green-400 flex items-center gap-1">
									<svg
										className="h-3 w-3"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="3"
										aria-hidden="true"
									>
										<polyline points="20 6 9 17 4 12" />
									</svg>
									Saved
								</span>
							)}
						</div>

						<div className="space-y-4">
							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-1.5">
									<label
										htmlFor="llm-provider"
										className="text-xs font-medium uppercase tracking-wide text-zinc-500"
									>
										Provider
									</label>
									<input
										id="llm-provider"
										type="text"
										value={llmProvider}
										onChange={(e) => setLlmProvider(e.target.value)}
										onBlur={handleLLMSave}
										className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-zinc-100 outline-none focus:border-fuchsia-500"
										placeholder="OpenAI, Anthropic, Groq..."
									/>
								</div>
								<div className="space-y-1.5">
									<label
										htmlFor="llm-model"
										className="text-xs font-medium uppercase tracking-wide text-zinc-500"
									>
										Model Name
									</label>
									<input
										id="llm-model"
										type="text"
										value={llmModel}
										onChange={(e) => setLlmModel(e.target.value)}
										onBlur={handleLLMSave}
										className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-zinc-100 outline-none focus:border-fuchsia-500"
										placeholder="gpt-4o-mini, claude-3-haiku..."
									/>
								</div>
							</div>

							<div className="space-y-1.5">
								<label
									htmlFor="llm-base-url"
									className="text-xs font-medium uppercase tracking-wide text-zinc-500"
								>
									Base API URL
								</label>
								<input
									id="llm-base-url"
									type="text"
									value={llmBaseUrl}
									onChange={(e) => setLlmBaseUrl(e.target.value)}
									onBlur={handleLLMSave}
									className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 text-sm text-zinc-100 outline-none focus:border-fuchsia-500"
									placeholder="https://api.openai.com/v1 (leave empty for OpenAI default)"
								/>
							</div>

							<div className="space-y-1.5">
								<label
									htmlFor="llm-api-key"
									className="text-xs font-medium uppercase tracking-wide text-zinc-500"
								>
									API Key
								</label>
								<div className="relative">
									<input
										id="llm-api-key"
										type={showApiKey ? "text" : "password"}
										value={llmApiKey}
										onChange={(e) => setLlmApiKey(e.target.value)}
										onBlur={handleLLMSave}
										className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-2.5 pr-10 text-sm text-zinc-100 outline-none focus:border-fuchsia-500"
										placeholder="sk-..."
									/>
									<button
										type="button"
										onClick={() => setShowApiKey(!showApiKey)}
										className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-500 hover:text-zinc-300"
									>
										{showApiKey ? (
											<svg
												width="16"
												height="16"
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth="2"
												aria-label="Hide API key"
											>
												<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
												<line x1="1" y1="1" x2="23" y2="23" />
											</svg>
										) : (
											<svg
												width="16"
												height="16"
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth="2"
												aria-label="Show API key"
											>
												<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
												<circle cx="12" cy="12" r="3" />
											</svg>
										)}
									</button>
								</div>
							</div>

							<div className="flex items-center gap-3">
								<button
									type="button"
									onClick={handleLLMTest}
									disabled={testing || !llmApiKey || !llmModel}
									className="rounded-xl border border-fuchsia-700 bg-fuchsia-950 px-4 py-2 text-xs font-semibold text-fuchsia-300 transition-all hover:border-fuchsia-500 hover:bg-fuchsia-900 disabled:cursor-not-allowed disabled:opacity-40"
								>
									{testing ? "Testing..." : "Test Connection"}
								</button>
								{testStatus && (
									<span
										className={`text-xs ${testStatus.success ? "text-green-400" : "text-red-400"}`}
									>
										{testStatus.success ? "✓" : "✗"} {testStatus.message}
									</span>
								)}
							</div>

							<p className="text-xs text-zinc-600">
								Configure an LLM for AI-generated intent questions on repeated
								violations.
							</p>
						</div>
					</section>

					{/* Study Goal */}
					<section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
						<div className="mb-4 flex items-center justify-between">
							<div className="flex items-center gap-2">
								<svg
									width="18"
									height="18"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									className="text-yellow-400"
									aria-label="Goal"
								>
									<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
									<polyline points="22 4 12 14.01 9 11.01" />
								</svg>
								<h2 className="text-base font-semibold text-zinc-100">
									Study Goal
								</h2>
							</div>
							{saved === "goal" && (
								<span className="text-xs text-green-400 flex items-center gap-1">
									<svg
										className="h-3 w-3"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="3"
										aria-hidden="true"
									>
										<polyline points="20 6 9 17 4 12" />
									</svg>
									Saved
								</span>
							)}
						</div>
						<textarea
							value={studyGoal}
							onChange={(e) => setStudyGoal(e.target.value)}
							onBlur={handleGoalBlur}
							rows={2}
							className="w-full resize-none rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 outline-none focus:border-fuchsia-500"
							placeholder="What are you working on right now?"
						/>
					</section>

					{/* Difficulty */}
					<section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
						<div className="mb-4 flex items-center justify-between">
							<div className="flex items-center gap-2">
								<svg
									width="18"
									height="18"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									className="text-blue-400"
									aria-label="Difficulty"
								>
									<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
								</svg>
								<h2 className="text-base font-semibold text-zinc-100">
									Difficulty
								</h2>
							</div>
							{saved === "difficulty" && (
								<span className="text-xs text-green-400 flex items-center gap-1">
									<svg
										className="h-3 w-3"
										viewBox="0 0 24 24"
										fill="none"
										stroke="currentColor"
										strokeWidth="3"
										aria-hidden="true"
									>
										<polyline points="20 6 9 17 4 12" />
									</svg>
									Saved
								</span>
							)}
						</div>
						<div className="grid grid-cols-3 gap-2">
							{(["gentle", "normal", "rustless"] as Difficulty[]).map((d) => (
								<button
									key={d}
									type="button"
									onClick={() => handleDifficultyChange(d)}
									className={`rounded-xl border py-2.5 text-sm font-semibold capitalize transition-all ${
										difficulty === d
											? d === "gentle"
												? "border-green-600 bg-green-950 text-green-400"
												: d === "normal"
													? "border-yellow-600 bg-yellow-950 text-yellow-400"
													: "border-red-700 bg-red-950 text-red-400"
											: "border-zinc-700 bg-zinc-950 text-zinc-400 hover:border-zinc-600"
									}`}
								>
									{d}
								</button>
							))}
						</div>
						<p className="mt-3 text-xs text-zinc-600">
							{difficulty === "gentle"
								? "Short delays, easy tasks, 5-min blocks"
								: difficulty === "normal"
									? "Balanced friction, 10-min blocks"
									: "Longest delays, hardest tasks, 30-min blocks"}
						</p>
					</section>

					{/* Blocked Sites */}
					<section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
						<div className="mb-4 flex items-center justify-between">
							<div className="flex items-center gap-2">
								<svg
									width="18"
									height="18"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2"
									className="text-red-400"
									aria-label="Blocked sites"
								>
									<circle cx="12" cy="12" r="10" />
									<line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
								</svg>
								<h2 className="text-base font-semibold text-zinc-100">
									Blocked Sites
								</h2>
							</div>
							<button
								type="button"
								onClick={() => setShowAddModal(true)}
								className="flex items-center gap-1 text-sm text-fuchsia-400 hover:text-fuchsia-300"
							>
								<svg
									width="14"
									height="14"
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									strokeWidth="2.5"
									aria-label="Add site"
								>
									<line x1="12" y1="5" x2="12" y2="19" />
									<line x1="5" y1="12" x2="19" y2="12" />
								</svg>
								Add
							</button>
						</div>

						{sitesLoading ? (
							<div className="space-y-2">
								{[1, 2, 3].map((i) => (
									<div
										key={i}
										className="h-12 animate-pulse rounded-xl bg-zinc-800"
									/>
								))}
							</div>
						) : sites.length === 0 ? (
							<div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950 py-8 text-center">
								<p className="text-sm text-zinc-600">No sites blocked yet.</p>
								<p className="mt-1 text-xs text-zinc-700">
									Add distracting sites you want to block.
								</p>
							</div>
						) : (
							<div className="space-y-2">
								{sites.map((site) => (
									<div
										key={site}
										className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3"
									>
										<div className="flex items-center gap-2">
											<svg
												width="14"
												height="14"
												viewBox="0 0 24 24"
												fill="none"
												stroke="#f87171"
												strokeWidth="2"
												aria-label="Blocked"
											>
												<circle cx="12" cy="12" r="10" />
												<line x1="4.93" y1="4.93" x2="19.07" y2="19.07" />
											</svg>
											<span className="text-sm text-zinc-200">{site}</span>
										</div>
										<button
											type="button"
											onClick={() => removeSite(site)}
											className="rounded-lg p-1 text-zinc-600 transition-colors hover:bg-zinc-800 hover:text-zinc-400"
										>
											<svg
												width="14"
												height="14"
												viewBox="0 0 24 24"
												fill="none"
												stroke="currentColor"
												strokeWidth="2"
												aria-label="Remove"
											>
												<line x1="18" y1="6" x2="6" y2="18" />
												<line x1="6" y1="6" x2="18" y2="18" />
											</svg>
										</button>
									</div>
								))}
							</div>
						)}
					</section>
				</div>

				{/* Footer */}
				<div className="mt-10 border-t border-zinc-800 pt-6 text-center">
					<p className="text-xs text-zinc-600">
						Focus Bitch — Built for people who need to get things done.
					</p>
				</div>
			</div>

			{showAddModal && (
				<AddSiteModal onClose={() => setShowAddModal(false)} onAdd={addSite} />
			)}
		</div>
	);
}
