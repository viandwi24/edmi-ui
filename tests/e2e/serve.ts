// Static server: maps /edmi-ui/* to apps/docs/dist/*. Usage: bun tests/e2e/serve.ts <port>
import { join, normalize } from "node:path";

const port = Number(process.argv[2] ?? 4399);
const root = normalize(join(import.meta.dir, "../../apps/docs/dist"));
const BASE = "/edmi-ui";

Bun.serve({
	port,
	async fetch(req) {
		const url = new URL(req.url);
		let p = decodeURIComponent(url.pathname);
		if (!p.startsWith(`${BASE}/`) && p !== BASE)
			return new Response("not found", { status: 404 });
		p = p.slice(BASE.length) || "/";
		const candidates = p.endsWith("/")
			? [join(root, p, "index.html")]
			: [join(root, p), join(root, p, "index.html"), join(root, `${p}.html`)];
		for (const c of candidates) {
			const path = normalize(c);
			if (!path.startsWith(root)) continue;
			const f = Bun.file(path);
			if ((await f.exists()) && f.size > 0 && !path.endsWith("/"))
				return new Response(f);
		}
		return new Response("not found", { status: 404 });
	},
});
console.log(`serving ${root} on http://localhost:${port}${BASE}/`);
