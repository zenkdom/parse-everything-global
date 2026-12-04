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

## Web Screenshot API in n8n (v2.1.1)

1. Choose **Resource**: `Scraping API (parse-everything.com)` → **Operation**: `Take Screenshot (/api/v1/screenshot)` (or `Cloud Browser` → `Take Screenshot (/v1/page/screenshot)`).
2. Enter **Target URL**, select **Image Format** (`png`, `webp`, or `jpeg`), and optionally toggle **Full Page Screenshot**.
3. Keep **Output As Binary File** enabled to pass `binary.data` directly into Google Drive, S3, Telegram, Slack, or Email nodes — or disable it to receive `image_base64` + `data_uri` JSON.
4. Expand **Screenshot Options** to configure `width`, `height`, `quality`, `deviceScaleFactor` (`1..3`), `darkMode`, `blockAds`, `omitBackground`, `selector` crop, `waitForSelector`, `hideSelectors`, and custom `proxy`.

---

## Manual Build & Publish to npm

```bash
cd AD/07_launches_and_integrations/n8n_node
npm install
npm run build
npm login
npm publish --access public
```
