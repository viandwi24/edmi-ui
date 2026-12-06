// Shared helpers for the llms.txt / llms-full.txt endpoints (llmstxt.org format). No runtime deps.
import { getCollection } from "astro:content";
import { AI_GROUPS, COMPONENT_GROUPS, EDMI_URL } from "../config";
import { EXAMPLES } from "../examples/index";

export const SUMMARY =
	"Edmi UI (EDitorial MInimalist) is a set of shadcn-compatible component registries for React (Base UI), Vue (Reka UI) and Svelte (Bits UI). Item names, anatomy and props match the stock shadcn ports, so adding an item with --overwrite restyles it in place. Components are flat by default, with opt-in depth through the elevation prop, plus 56 AI chat and agent items (ai-*). Independent project, MIT licensed.";

const GS_ORDER = [
	"getting-started",
	"getting-started/why-edmi",
	"getting-started/installation/react",
	"getting-started/installation/vue",
	"getting-started/installation/svelte",
	"getting-started/theming",
	"getting-started/elevation",
	"getting-started/rules",
	"getting-started/accessibility",
	"getting-started/browser-support",
	"getting-started/upgrading",
	"getting-started/troubleshooting",
	"getting-started/faq",
	"getting-started/skills",
];

export interface Page {
	id: string;
	title: string;
	description: string;
	body: string;
	url: string;
}

const pageUrl = (id: string) =>
	id === "index" ? `${EDMI_URL}/` : `${EDMI_URL}/${id}/`;

function clean(body: string): string {
	return body
		.replace(/^import .*$/gm, "")
		.replace(/^\s*<[A-Z][A-Za-z]*\b[^>]*\/>\s*$/gm, "")
		.replace(/^\s*<\/?[A-Z][A-Za-z]*\b[^>]*>\s*$/gm, "")
		.replace(/\n{3,}/g, "\n\n")
		.trim();
}

export async function loadPages() {
	const all = await getCollection("docs");
	const pages: Page[] = all.map((e) => ({
		id: e.id,
		title: e.data.title,
		description: e.data.description ?? "",
		body: clean(e.body ?? ""),
		url: pageUrl(e.id),
	}));
	const byId = new Map(pages.map((p) => [p.id, p]));
	const gettingStarted = GS_ORDER.map((id) => byId.get(id)).filter(
		(p): p is Page => !!p,
	);
	for (const p of pages) {
		if (p.id.startsWith("getting-started") && !gettingStarted.includes(p))
			gettingStarted.push(p);
	}
	const group = (dir: string) =>
		pages
			.filter((p) => p.id.startsWith(`components/${dir}/`))
			.sort((a, b) => a.title.localeCompare(b.title, "en"));
	const sections = [
		...COMPONENT_GROUPS.map((g) => ({
			label: `UI · ${g.label}`,
			pages: group(g.dir),
		})),
		...AI_GROUPS.map((g) => ({
			label: `AI · ${g.label}`,
			pages: group(g.dir),
		})),
	].filter((s) => s.pages.length);
	return { gettingStarted, sections };
}

export { EDMI_URL, EXAMPLES };
