import { expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "..", "packages/react/registry");

function walk(dir: string): string[] {
	return readdirSync(dir).flatMap((n) => {
		const p = join(dir, n);
		return statSync(p).isDirectory() ? walk(p) : [p];
	});
}

/** Strip leading blank lines and comments, return the first code line. */
function firstCode(src: string): string {
	let s = src.trimStart();
	for (;;) {
		if (s.startsWith("//")) s = s.slice(s.indexOf("\n") + 1).trimStart();
		else if (s.startsWith("/*")) s = s.slice(s.indexOf("*/") + 2).trimStart();
		else return s;
	}
}

test("React registry files using hooks or context start with 'use client'", () => {
	const bad: string[] = [];
	// Plain hook modules are only imported from client components; `useRender` (Base UI) is a pure helper.
	for (const f of walk(root).filter(
		(p) => /\.tsx$/.test(p) && !p.includes("/hooks/"),
	)) {
		const src = readFileSync(f, "utf8");
		const code = src
			.replace(/\/\*[\s\S]*?\*\//g, "")
			.replace(/^\s*\/\/.*$/gm, "");
		const usesClient =
			/\buse(?!Render\b)[A-Z]\w*\s*[(<]/.test(code) ||
			/\bcreateContext\b/.test(code);
		if (!usesClient) continue;
		if (!/^["']use client["']/.test(firstCode(src)))
			bad.push(f.slice(root.length - 24));
	}
	expect(bad).toEqual([]);
});
