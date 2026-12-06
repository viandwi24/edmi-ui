import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

/**
 * RTL regression guard: registry sources use logical utilities (ms-/me-, ps-/pe-, start-/end-,
 * text-start/end, rounded-s/e, border-s/e) so they mirror under dir="rtl".
 * Physical utilities are only allowed where the side is physical by meaning (listed below).
 */
const ROOT = resolve(import.meta.dirname, "..");
const PORTS = [
	"packages/react/registry",
	"packages/vue/registry",
	"packages/svelte/src/lib/registry",
];
const EXT = /\.(tsx|ts|vue|svelte)$/;

const UTIL = "(?:ml|mr|pl|pr|scroll-ml|scroll-mr|scroll-pl|scroll-pr)";
const PHYSICAL = new RegExp(
	`(?<=^|[\\s"'\`:!{])-?(?:${UTIL}-(?!aligned)|(?:left|right)-(?!aligned)|(?:text-left|text-right|float-left|float-right)(?![\\w-])|rounded-(?:tl|tr|bl|br|l|r)(?=$|[-\\s"'\`])|border-(?:l|r)(?=$|[-\\s"'\`]))`,
	"g",
);

type Allowed = { file?: RegExp; token: RegExp; line?: RegExp; reason: string };
const ALLOWED: Allowed[] = [
	{
		token:
			/(?:^|[^\w])(?:group-)?(?:peer-)?data-\[side=|\[\[data-side=|data-\[(?:swipe|vaul-drawer)-direction=/,
		reason:
			"placement driven by a physical side/direction attribute (Sheet, Drawer, Tooltip, Popover, Sidebar, Menu sub-content)",
	},
	{
		file: /carousel/i,
		token: /./,
		reason:
			"Carousel: embla axis math is physical (arrows, item gutters); RTL needs embla `direction`",
	},
	{
		file: /sidebar/i,
		token: /after:left-full|variant=inset/,
		reason:
			"Sidebar side is physical (side=left|right): rail edge and inset margin follow the sidebar, not the text direction",
	},
	{
		file: /(?:^|\/)Sidebar\.vue$/,
		token: /^['"`]?(?:left|right)-0$|offcanvas\]:(?:left|right)-/,
		reason: "Sidebar side=left|right ternary (physical side)",
	},
	{
		token: /(?:^|:)left-1\/2$/,
		line: /-translate-x-1\/2/,
		reason:
			"centering with -translate-x-1/2 must stay physical (a logical inset would shift off-centre in RTL)",
	},
	{
		token: /^after:left-1\/2$/,
		line: /after:-translate-x-1\/2/,
		reason: "centered pseudo-element paired with a physical translate",
	},
];

function walk(dir: string, out: string[] = []): string[] {
	for (const e of readdirSync(dir)) {
		const p = join(dir, e);
		if (statSync(p).isDirectory()) {
			if (e !== "node_modules") walk(p, out);
		} else if (EXT.test(e)) out.push(p);
	}
	return out;
}

export function violations(): string[] {
	const found: string[] = [];
	for (const port of PORTS) {
		for (const file of walk(join(ROOT, port))) {
			const rel = relative(ROOT, file);
			const src = readFileSync(file, "utf8");
			for (const m of src.matchAll(PHYSICAL)) {
				const off = m.index ?? 0;
				let a = off;
				while (a > 0 && !/\s/.test(src[a - 1] ?? "")) a--;
				let e = off;
				while (e < src.length && !/\s/.test(src[e] ?? "")) e++;
				const token = src.slice(a, e);
				const ls = src.lastIndexOf("\n", off) + 1;
				const le = src.indexOf("\n", off);
				const line = src.slice(ls, le === -1 ? undefined : le);
				const ok = ALLOWED.some(
					(r) =>
						(!r.file || r.file.test(rel)) &&
						r.token.test(token) &&
						(!r.line || r.line.test(line)),
				);
				if (!ok) {
					const n = src.slice(0, off).split("\n").length;
					found.push(`${rel}:${n}  ${token.slice(0, 100)}`);
				}
			}
		}
	}
	return found;
}

describe("RTL: registry sources use logical utilities", () => {
	test("no physical left/right utilities outside the allow-list", () => {
		const v = violations();
		expect(
			v,
			`Use ms-/me-/ps-/pe-/start-/end-/text-start/rounded-s/border-e, or add an ALLOWED entry with a reason:\n${v.join("\n")}`,
		).toEqual([]);
	});

	test("every allow-list entry has a reason", () => {
		for (const r of ALLOWED) expect(r.reason.length).toBeGreaterThan(10);
	});
});
