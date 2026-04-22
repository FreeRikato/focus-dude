import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config";

export default mergeConfig(
	viteConfig,
	defineConfig({
		test: {
			globals: true,
			environment: "happy-dom",
			setupFiles: ["./src/setupTests.ts"],
			include: ["src/**/*.{test,spec}.{ts,tsx}"],
			exclude: [
				"src/main.tsx",
				"src/challenge.tsx",
				"src/options.tsx",
				"src/vite-env.d.ts",
			],
		},
	}),
);
