import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

const ROOT = join(import.meta.dirname, "../..");
export const FRAMEWORKS = ["react", "vue", "svelte"] as const;
export type Framework = (typeof FRAMEWORKS)[number];

/** Every components/<group>/<name>.mdx -> { group, name, route } */
export function componentPages() {
	const base = join(ROOT, "apps/docs/src/content/docs/components");
	const out: { group: string; name: string; route: string }[] = [];
	for (const group of readdirSync(base)) {
		const dir = join(base, group);
		if (!statSync(dir).isDirectory()) continue;
		for (const f of readdirSync(dir)) {
			if (!f.endsWith(".mdx")) continue;
			const name = f.replace(/\.mdx$/, "");
			out.push({ group, name, route: `/edmi-ui/components/${group}/${name}/` });
		}
	}
	return out.sort((a, b) => a.route.localeCompare(b.route));
}

/** Example slugs parsed from src/examples/index.ts */
export function exampleSlugs(): string[] {
	const src = readFileSync(
		join(ROOT, "apps/docs/src/examples/index.ts"),
		"utf8",
	);
	return [...src.matchAll(/^\s*slug:\s*"([^"]+)"/gm)].map((m) => m[1]);
}

export async function setFramework(page: Page, fw: Framework) {
	await page.addInitScript((f) => {
		localStorage.setItem("edmi-framework", f);
	}, fw);
}

/**
 * Console/page error collector. Known noisy messages are filtered here:
 * - 404s for optional assets (favicon, remote Rive artwork / fonts): network noise, not app errors.
 * - Failed external requests (Google Fonts, Rive CDN) when the runner is offline-ish.
 */
const NOISE = [/Failed to load resource/i, /net::ERR_/i, /favicon/i];

export function collectErrors(page: Page) {
	const errors: string[] = [];
	page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
	page.on("console", (m) => {
		if (m.type() !== "error") return;
		const t = m.text();
		if (NOISE.some((r) => r.test(t))) return;
		errors.push(`console.error: ${t.slice(0, 300)}`);
	});
	return errors;
}
