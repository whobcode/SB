import { Hono } from "hono";

type Bindings = { AI: Ai; ASSETS: Fetcher; GITHUB_TOKEN?: string; SCRIPTS_REPO?: string };
const app = new Hono<{ Bindings: Bindings }>();

const DEFAULT_REPO = "whobcode/Python-Scripts";

function ghHeaders(env: Bindings): HeadersInit {
  const h: HeadersInit = { "User-Agent": "sb-script-browser", Accept: "application/vnd.github+json" };
  if (env.GITHUB_TOKEN) (h as any).Authorization = `Bearer ${env.GITHUB_TOKEN}`;
  return h;
}

interface ScriptFile { path: string; name: string; dir: string; size: number; url: string; }

// List all .py files in the configured repo (default branch tree, recursive).
async function listScripts(env: Bindings): Promise<{ repo: string; scripts: ScriptFile[] }> {
  const repo = env.SCRIPTS_REPO || DEFAULT_REPO;
  const info = (await (await fetch(`https://api.github.com/repos/${repo}`, { headers: ghHeaders(env) })).json()) as any;
  const branch = info.default_branch || "main";
  const tree = (await (await fetch(`https://api.github.com/repos/${repo}/git/trees/${branch}?recursive=1`, { headers: ghHeaders(env) })).json()) as any;
  const scripts: ScriptFile[] = (tree.tree || [])
    .filter((n: any) => n.type === "blob" && n.path.endsWith(".py"))
    .map((n: any) => ({
      path: n.path,
      name: n.path.split("/").pop(),
      dir: n.path.includes("/") ? n.path.split("/").slice(0, -1).join("/") : "(root)",
      size: n.size ?? 0,
      url: `https://raw.githubusercontent.com/${repo}/${branch}/${n.path}`,
    }));
  return { repo, scripts };
}

app.get("/api/scripts", async (c) => {
  try { return c.json(await listScripts(c.env)); }
  catch (e: any) { return c.json({ error: e.message ?? "failed to list" }, 502); }
});

// Return raw source of a single script (proxied so the browser avoids CORS/rate issues).
app.get("/api/raw", async (c) => {
  const url = c.req.query("url");
  if (!url || !/^https:\/\/raw\.githubusercontent\.com\//.test(url)) return c.json({ error: "valid raw url required" }, 400);
  const res = await fetch(url, { headers: ghHeaders(c.env) });
  if (!res.ok) return c.json({ error: "fetch failed" }, 502);
  return c.text(await res.text());
});

// AI search: pick the scripts whose paths best match a natural-language query.
app.post("/api/search", async (c) => {
  const { query } = (await c.req.json().catch(() => ({ query: "" }))) as { query?: string };
  if (!query) return c.json({ error: "query required" }, 400);
  const { scripts } = await listScripts(c.env);
  const index = scripts.map((s, i) => `${i}: ${s.path}`).join("\n");
  const out = (await c.env.AI.run("@cf/meta/llama-3.1-8b-instruct", {
    messages: [
      { role: "system", content: "You match user intent to script file paths. Reply ONLY with a comma-separated list of the matching index numbers, most relevant first. No prose." },
      { role: "user", content: `Query: ${query}\n\nScripts:\n${index}` },
    ],
  })) as { response?: string };
  const picks = (out.response ?? "").match(/\d+/g)?.map(Number).filter((n) => n < scripts.length) ?? [];
  const seen = new Set<number>();
  const results = picks.filter((n) => !seen.has(n) && seen.add(n)).slice(0, 25).map((n) => scripts[n]);
  return c.json({ query, results });
});

export default app;
