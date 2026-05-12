import { useEffect, useState } from "react";
import { generateIntentQuestion } from "../../services/llm";
import { getLLMSettings } from "../../utils/storage";

interface Props {
	site: string;
	violations: number;
	onComplete: () => void;
}

export function AIIntentQuestion({ site, violations, onComplete }: Props) {
	const [question, setQuestion] = useState("");
	const [answer, setAnswer] = useState("");
	const [loading, setLoading] = useState(true);
	const [errorMsg, setErrorMsg] = useState("");
	const [step, setStep] = useState<"question" | "reflect">("question");

	useEffect(() => {
		let cancelled = false;
		(async () => {
			const settings = await getLLMSettings();
			if (cancelled) return;

			const { question: q, error } = await generateIntentQuestion(
				site,
				violations,
				settings,
			);
			if (cancelled) return;

			if (q) {
				setQuestion(q);
				setLoading(false);
			} else {
				setErrorMsg(error ?? "Failed to generate question.");
				setLoading(false);
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [site, violations]);

	if (loading) {
		return (
			<div className="flex h-full flex-col items-center justify-center gap-4 px-8">
				<div className="flex items-center gap-3">
					<div className="h-5 w-5 animate-spin rounded-full border-2 border-fuchsia-500 border-t-transparent" />
					<span className="text-sm text-zinc-400">
						Generating your question...
					</span>
				</div>
				<p className="text-xs text-zinc-600">
					This takes a moment while the AI thinks.
				</p>
			</div>
		);
	}

	if (errorMsg) {
		return (
			<div className="flex h-full flex-col items-center justify-center gap-6 px-8 text-center">
				<div>
					<p className="text-xs font-semibold uppercase tracking-[0.3em] text-red-400">
						AI Error
					</p>
					<p className="mt-2 text-lg font-medium text-zinc-300">
						Why are you visiting{" "}
						<span className="text-fuchsia-400">{site}</span>?
					</p>
					{errorMsg && (
						<p className="mt-1 text-xs text-red-500/80 max-w-xs break-words">
							{errorMsg}
						</p>
					)}
				</div>

				<div className="flex flex-wrap justify-center gap-3">
					{[
						"Bored",
						"Stressed",
						"Tired",
						"Anxious",
						"Distracted",
						"Curious",
					].map((f) => (
						<button
							key={f}
							type="button"
							onClick={() => {
								setStep("reflect");
							}}
							className="rounded-xl border border-zinc-700 bg-zinc-900 px-5 py-3 text-sm font-medium text-zinc-200 transition-all hover:border-fuchsia-500 hover:bg-zinc-800"
						>
							{f}
						</button>
					))}
				</div>
			</div>
		);
	}

	if (step === "question") {
		return (
			<div className="flex h-full flex-col items-center justify-center gap-8 px-8">
				<div className="text-center">
					<p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
						AI Intent Check
					</p>
					<p className="mt-4 text-xl font-semibold text-zinc-100">{question}</p>
				</div>

				<div className="flex gap-3">
					<button
						type="button"
						onClick={() => setStep("reflect")}
						className="rounded-xl border border-zinc-700 bg-zinc-900 px-6 py-3 text-sm font-medium text-zinc-200 transition-all hover:border-fuchsia-500 hover:bg-zinc-800"
					>
						I want to reflect
					</button>
					<button
						type="button"
						onClick={onComplete}
						className="rounded-xl bg-fuchsia-600 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-fuchsia-500"
					>
						I choose to focus
					</button>
				</div>

				<button
					type="button"
					onClick={() => setStep("reflect")}
					className="text-xs text-zinc-600 underline hover:text-zinc-400"
				>
					Skip to reflection
				</button>
			</div>
		);
	}

	// step === 'reflect'
	return (
		<div className="flex h-full flex-col items-center justify-center gap-8 px-8">
			<div className="text-center">
				<p className="text-xs font-semibold uppercase tracking-[0.3em] text-zinc-500">
					Goal Reaffirmation
				</p>
				<p className="mt-2 text-base text-zinc-400">
					Type your current focus goal:
				</p>
			</div>

			<textarea
				value={answer}
				onChange={(e) => setAnswer(e.target.value)}
				className="w-full max-w-md resize-none rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-zinc-100 outline-none focus:border-fuchsia-500"
				rows={3}
				placeholder="My current task is..."
			/>

			<button
				type="button"
				onClick={() => {
					if (answer.trim().length > 0) {
						onComplete();
					}
				}}
				disabled={answer.trim().length === 0}
				className="rounded-xl bg-fuchsia-600 px-8 py-3 text-sm font-semibold text-white transition-all hover:bg-fuchsia-500 disabled:cursor-not-allowed disabled:opacity-40"
			>
				I choose to focus instead
			</button>
		</div>
	);
}
