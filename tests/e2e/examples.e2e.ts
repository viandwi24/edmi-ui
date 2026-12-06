import { expect, test } from "@playwright/test";
import { collectErrors, exampleSlugs, FRAMEWORKS } from "./helpers";
import { isKnown } from "./known-violations";

for (const slug of exampleSlugs()) {
	for (const fw of FRAMEWORKS) {
		test(`example ${slug} [${fw}]`, async ({ page }) => {
			const errors = collectErrors(page);
			const route = `/edmi-ui/examples/${slug}/render/${fw}/`;
			await page.goto(route, { waitUntil: "load" });
			await page.waitForTimeout(1500);
			const len = await page.evaluate(
				() =>
					document.body.innerText.trim().length + document.body.children.length,
			);
			expect(len).toBeGreaterThan(0);
			const real = errors.filter(() => !isKnown("console", route));
			expect(real, real.join("\n")).toEqual([]);
		});
	}
}
