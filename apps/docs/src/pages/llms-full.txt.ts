import type { APIRoute } from "astro";
import { loadPages, SUMMARY } from "../lib/llms";

export const prerender = true;

export const GET: APIRoute = async () => {
	const { gettingStarted, sections } = await loadPages();
	const pages = [...gettingStarted, ...sections.flatMap((s) => s.pages)];
	const out = ["# Edmi UI", "", `> ${SUMMARY}`, ""];
	for (const p of pages) {
		out.push(`# ${p.title}`, "", `Source: ${p.url}`, "", p.body, "", "---", "");
	}
	return new Response(out.join("\n"), {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
