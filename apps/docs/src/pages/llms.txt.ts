import type { APIRoute } from "astro";
import { EDMI_URL, EXAMPLES, loadPages, SUMMARY } from "../lib/llms";

export const prerender = true;

const line = (title: string, url: string, desc: string) =>
	`- [${title}](${url})${desc ? `: ${desc.replace(/\s+/g, " ")}` : ""}`;

export const GET: APIRoute = async () => {
	const { gettingStarted, sections } = await loadPages();
	const out: string[] = ["# Edmi UI", "", `> ${SUMMARY}`, ""];
	out.push(
		`Full documentation as one file: ${EDMI_URL}/llms-full.txt`,
		"",
		"## Getting Started",
		"",
		...gettingStarted.map((p) => line(p.title, p.url, p.description)),
		"",
	);
	for (const s of sections) {
		out.push(
			`## Components: ${s.label}`,
			"",
			...s.pages.map((p) => line(p.title, p.url, p.description)),
			"",
		);
	}
	out.push(
		"## Examples",
		"",
		...EXAMPLES.map((e) =>
			line(e.title, `${EDMI_URL}/examples/${e.slug}/`, ""),
		),
		"",
	);
	return new Response(out.join("\n"), {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
