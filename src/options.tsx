import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { OptionsPage } from "./components/OptionsPage";

const root = document.getElementById("root");
if (root) {
	createRoot(root).render(
		<StrictMode>
			<OptionsPage />
		</StrictMode>,
	);
}
