import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./challenge.css";
import { ChallengeOverlay } from "./challenges/ChallengeOverlay";
import type { Difficulty, TaskConfig } from "./types";
import { markChallengeComplete } from "./utils/storage";

function ChallengeApp() {
	const params = new URLSearchParams(window.location.search);
	const site = params.get("site") ?? "this site";
	const tier = parseInt(params.get("tier") ?? "1", 10);
	const difficulty = (params.get("difficulty") ?? "normal") as Difficulty;
	const taskId = params.get("taskId") ?? "type-sentence";
	const category = params.get("category") ?? "micro-friction";

	console.log(
		"[FocusBitch Challenge] URL params:",
		Object.fromEntries(params.entries()),
	);
	console.log(
		"[FocusBitch Challenge] Rendering task:",
		taskId,
		"category:",
		category,
		"tier:",
		tier,
	);

	const task: TaskConfig = {
		id: taskId as TaskConfig["id"],
		category: category as TaskConfig["category"],
		weight: 1,
	};

	const handleComplete = async () => {
		await markChallengeComplete(site);
		window.close();
	};

	return (
		<ChallengeOverlay
			site={site}
			tier={tier}
			task={task}
			difficulty={difficulty}
			onComplete={handleComplete}
		/>
	);
}

const root = document.getElementById("root");
if (root) {
	createRoot(root).render(
		<StrictMode>
			<ChallengeApp />
		</StrictMode>,
	);
}
