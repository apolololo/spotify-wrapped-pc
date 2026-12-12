const OWNER = "apolololo";
const ORIGIN = "https://apolololo.github.io";
const VERSION = /^\d{1,3}\.\d{1,3}\.\d{1,3}$/;
const ID = /^[0-9a-f]{16}$/;
const OS = ["Windows", "macOS", "Linux", "Other"];
const SRC = ["marketplace", "manual"];
const LANG = /^[a-z]{2,5}(-[A-Za-z]{2,4})?$|^auto$/;

const cors = (origin) => ({
	"Access-Control-Allow-Origin": origin === ORIGIN ? ORIGIN : "*",
	"Access-Control-Allow-Headers": "Authorization, Content-Type",
	"Access-Control-Allow-Methods": "GET, POST, OPTIONS",
	"Access-Control-Max-Age": "86400",
	Vary: "Origin",
});
const reply = (body, status, origin) => new Response(body === null ? null : JSON.stringify(body), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(origin) } });

async function isOwner(request, fetcher) {
	const auth = request.headers.get("Authorization") || "";
	const token = auth.replace(/^Bearer\s+/i, "");
	if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(token)) return false;
	const res = await fetcher("https://api.github.com/user", { headers: { Authorization: "Bearer " + token, "User-Agent": "yearly-rewind-stats", Accept: "application/vnd.github+json" } });
	if (!res.ok) return false;
	const me = await res.json().catch(() => null);
	return String(me?.login || "").toLowerCase() === OWNER;
}

export async function handle(request, env, fetcher = fetch, now = Date.now()) {
	const origin = request.headers.get("Origin") || "";
	const url = new URL(request.url);
	if (request.method === "OPTIONS") return reply(null, 204, origin);

	if (url.pathname === "/ping" && request.method === "POST") {
		const raw = await request.text();
		if (raw.length > 400) return reply({ error: "too large" }, 413, origin);
		let d;
		try { d = JSON.parse(raw); } catch { return reply({ error: "bad request" }, 400, origin); }
		if (!ID.test(d.s) || !VERSION.test(d.v) || !OS.includes(d.os) || !SRC.includes(d.src) || !LANG.test(String(d.lang || "auto"))) return reply({ error: "bad request" }, 400, origin);
		const seconds = Math.floor(now / 1000);
		await env.DB.prepare(
			"INSERT INTO sessions (id, v, os, src, lang, first, last) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?6) ON CONFLICT(id) DO UPDATE SET v = ?2, os = ?3, src = ?4, lang = ?5, last = ?6"
		).bind(d.s, d.v, d.os, d.src, String(d.lang || "auto"), seconds).run();
		if (Math.random() < 0.02) await env.DB.prepare("DELETE FROM sessions WHERE last < ?1").bind(seconds - 30 * 86400).run();
		return reply({ ok: true }, 200, origin);
	}

	if (url.pathname === "/stats" && request.method === "GET") {
		if (!(await isOwner(request, fetcher))) return reply({ error: "forbidden" }, 403, origin);
		const minutes = Math.min(43200, Math.max(1, Number(url.searchParams.get("minutes")) || 15));
		const seconds = Math.floor(now / 1000);
		const since = seconds - minutes * 60;
		const rows = (await env.DB.prepare("SELECT id, v, os, src, lang, first, last FROM sessions WHERE last >= ?1 ORDER BY last DESC LIMIT 1000").bind(since).all()).results || [];
		const active = (await env.DB.prepare("SELECT COUNT(*) AS n FROM sessions WHERE last >= ?1").bind(seconds - 900).first())?.n || 0;
		const counts = new Map();
		rows.forEach((r) => counts.set(r.v, (counts.get(r.v) || 0) + 1));
		return reply({
			total: rows.length,
			active,
			versions: [...counts].map(([v, n]) => ({ v, n })),
			sessions: rows.map((r) => ({ s: r.id, v: r.v, os: r.os, src: r.src, lang: r.lang, seen: seconds - r.last, length: r.last - r.first })),
		}, 200, origin);
	}

	return reply({ error: "not found" }, 404, origin);
}

export default { fetch: (request, env) => handle(request, env) };
