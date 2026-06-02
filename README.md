# Script Browser (SB)

A searchable web catalog of the [`Python-Scripts`](https://github.com/whobcode/Python-Scripts) repo,
running on Cloudflare Workers (TypeScript + Hono + Workers AI). Lists every `.py` file live from the
GitHub API, lets you read source in-browser, and offers natural-language AI search over the catalog.

## Features
- Live file listing grouped by directory (GitHub trees API)
- Click to view raw source (proxied through the Worker)
- Instant name filter + AI semantic search ("scripts that resize images")
- Point it at any repo via the `SCRIPTS_REPO` var

## Run
```bash
npm install
npm run dev
```
Optional: `wrangler secret put GITHUB_TOKEN` to raise the GitHub API rate limit (60→5000/hr).

## Deploy
```bash
npm run deploy
```

## API
- `GET  /api/scripts`        list `.py` files
- `GET  /api/raw?url=..`     proxy raw source
- `POST /api/search` `{query}` → AI-ranked matches

## Config
- `SCRIPTS_REPO` var (default `whobcode/Python-Scripts`)
- `GITHUB_TOKEN` secret (optional)

## Stack
Cloudflare Workers · Hono · Workers AI · GitHub API
