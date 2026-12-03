# n8n-nodes-parse-everything

Official n8n Community Node for [Parse Everything](https://parse-everything.com) & [Cloud Browser](https://browser.parse-everything.com).

Supports:
- **Scraping API (`parse-everything.com`)**: Extract URL (`/api/v1/extract` — `10 cr` TLS / `50 cr` JS, `0 cr` on errors), **Web Screenshot API** (`/api/v1/screenshot` — PNG/JPEG/WebP, full page, dark mode, ad-blocking, binary or base64 JSON), Async Batch (`up to 100 URLs`), Batch Polling.
- **Cloud Browser (`browser.parse-everything.com`)**: Headless Browser Scrape (`/v1/page/scrape` with CSS `waitForSelector`), **Headless Screenshot** (`/v1/page/screenshot`), Spawn/List/Close CDP Sessions (`/v1/sessions`).

---

## Installation in n8n

1. Go to **Settings > Community Nodes**.
2. Click **Install** and enter `n8n-nodes-parse-everything`.
3. Create a **Parse Everything API** credential and paste your unified API key (`pe_live_...`).

---

## Manual Build & Publish to npm

```bash
cd AD/07_launches_and_integrations/n8n_node
npm install
npm run build
npm login
npm publish --access public
```
