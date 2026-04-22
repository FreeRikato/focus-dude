import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import "./index.css";
import App from "./App.tsx";

const root = document.getElementById("root");
if (root) {
	createRoot(root).render(
		<StrictMode>
			<Toaster
				position="top-center"
				toastOptions={{
					style: {
						background: "#27272a",
						color: "#fafafa",
						border: "1px solid #3f3f46",
					},
				}}
			/>
			<App />
		</StrictMode>,
	);
}
