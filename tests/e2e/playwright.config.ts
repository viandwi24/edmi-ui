import { join } from "node:path";
import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT ?? 4399);

export default defineConfig({
	testDir: ".",
	testMatch: "*.e2e.ts",
	timeout: 60_000,
	fullyParallel: true,
	workers: 2,
	retries: process.env.CI ? 1 : 0,
	reporter: [["list"], ["html", { outputFolder: "./.report", open: "never" }]],
	outputDir: "./.results",
	use: {
		baseURL: `http://localhost:${PORT}`,
		trace: "retain-on-failure",
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	// Requires `bun run --filter @edmi-ui/docs build` first (serves apps/docs/dist).
	webServer: {
		command: `bun ${join(import.meta.dirname, "serve.ts")} ${PORT}`,
		url: `http://localhost:${PORT}/edmi-ui/`,
		reuseExistingServer: !process.env.CI,
		timeout: 30_000,
	},
});
