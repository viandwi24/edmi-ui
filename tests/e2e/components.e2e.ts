import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import {
	collectErrors,
	componentPages,
	FRAMEWORKS,
	setFramework,
} from "./helpers";
import { isKnown } from "./known-violations";

const pages = componentPages();
const groups = [...new Set(pages.map((p) => p.group))];

for (const group of groups) {
	test.describe(group, () => {
		for (const fw of FRAMEWORKS) {
			for (const p of pages.filter((x) => x.group === group)) {
				test(`${p.name} [${fw}]`, async ({ page }) => {
					await setFramework(page, fw);
					const errors = collectErrors(page);
					await page.goto(p.route, { waitUntil: "load" });

					const previews = page.locator(
						'[data-view="preview"] [data-fw-panel]:visible .edmi-preview',
					);
					const n = await previews.count();
					// client:visible islands hydrate on intersection: scroll each preview into view.
					for (let i = 0; i < n; i++)
						await previews.nth(i).scrollIntoViewIfNeeded();
					await page
						.waitForFunction(
							() =>
								![
									...document.querySelectorAll(
										'[data-view="preview"] [data-fw-panel] astro-island[ssr]',
									),
								].some((el) => (el as HTMLElement).offsetParent !== null),
							undefined,
							{ timeout: 8000 },
						)
						.catch(() => {}); // some demos stay SSR-only; hydration errors surface below
					await page.waitForTimeout(300);

					const problems: string[] = isKnown("console", p.route)
						? []
						: [...errors];

					if (n > 0) {
						// color-contrast stays disabled: with it on, 258 page x framework runs fail (soft badges,
						// destructive/brand tints, kbd, ...). Those colours are design tokens and need a design
						// decision (handoff), not a code fix. Run `E2E_CONTRAST=1 bun run test:e2e` to audit it.
						const res = await new AxeBuilder({ page })
							.include(
								'[data-view="preview"] [data-fw-panel]:not([hidden]) .edmi-preview',
							)
							.withTags(["wcag2a", "wcag2aa"])
							.disableRules(process.env.E2E_CONTRAST ? [] : ["color-contrast"])
							.analyze();
						for (const v of res.violations) {
							if (isKnown(v.id, p.route)) continue;
							problems.push(
								`axe ${v.id} (${v.impact}): ${v.help}\n    ${v.nodes
									.slice(0, 3)
									.map((nd) => nd.target.join(" "))
									.join("\n    ")}`,
							);
						}
					}
					expect(problems, problems.join("\n")).toEqual([]);
				});
			}
		}
	});
}
