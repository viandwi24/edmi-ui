// Explicit a11y / console exceptions that are intentional. Each entry: axe rule id (or "console"),
// route substring ("*" = every page), reason. Entries apply to every framework. Keep this list short and
// justified; `E2E_NO_ALLOWLIST=1 bun run test:e2e` ignores it to audit the full set.
export type Known = { rule: string; route: string; reason: string };

export const KNOWN_VIOLATIONS: Known[] = [
	{
		rule: "nested-interactive",
		route: "/components/ai-runtime/ai-stack-trace/",
		reason:
			"StackTraceHeader is a role=button row that contains the copy/expand action buttons (stock AI Elements anatomy: the whole header toggles). Fixing it means splitting the header into trigger + actions, which changes the component API and click target; needs a maintainer decision.",
	},
	{
		rule: "scrollable-region-focusable",
		route: "/components/patterns/index-row/",
		reason:
			"The stock Table container (overflow-x-auto) scrolls only when the demo is narrower than its columns. Making every Table container a tab stop is a behaviour change for all tables (stock shadcn anatomy), so it is left to the consumer; not a registry bug.",
	},
];

export function isKnown(rule: string, route: string): boolean {
	if (process.env.E2E_NO_ALLOWLIST) return false;
	return KNOWN_VIOLATIONS.some(
		(k) => k.rule === rule && (k.route === "*" || route.includes(k.route)),
	);
}
