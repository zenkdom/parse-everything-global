# parse-everything

Official Node.js and TypeScript SDK for [Parse Everything](https://parse-everything.com) & [Cloud Browser](https://browser.parse-everything.com) — Anti-Bot Scraping API and Remote Headless Chromium CDP Cluster.

- **Fast TLS Core (`render_js: false`)**: `10 credits` per successful extraction (HTTP 200–399).
- **Full Chromium Render (`render_js: true`) / Cloud Browser CDP & `/v1/page/scrape`**: `50 credits` per successful extraction or CDP connect.
- **Zero-Risk Policy**: Failed, blocked, or unreachable requests cost **0 credits**.

---

## Installation

```bash
npm install parse-everything
```

*(Requires Node.js 18+ with zero external runtime dependencies.)*

---

## Usage Examples

### 1. Single URL Scraping (`/api/v1/extract`)

```typescript
import { ParseEverything } from 'parse-everything';

const client = new ParseEverything(process.env.PARSE_EVERYTHING_API_KEY!);

const res = await client.scrape({
  target_url: 'https://parse-everything.com/demo/cloudflare',
  country_code: 'US',
  render_js: true,
  extract_text: true,
  selectors: { titles: 'h1', prices: '.price' },
});

console.log('Status:', res.data.http_status);
console.log('Clean Text:', res.data.cleaned_text);
console.log('Selectors:', res.data.selectors_data);
```

### 2. Cloud Browser CDP & One-Shot Scrape (`browser.parse-everything.com`)

```typescript
// Direct headless browser render (/v1/page/scrape)
const rendered = await client.scrapePage({
  url: 'https://example.com',
  waitForSelector: 'h1',
  extractText: true,
});
console.log(rendered.page_title, rendered.cleaned_text);

// Or connect Playwright / Puppeteer via WebSocket CDP
const wsUrl = client.getCdpUrl({ stealth: true, persistent: false });
// const browser = await chromium.connectOverCDP(wsUrl);
```

### 3. Verify Webhook HMAC Signature (`X-Parse-Signature`)

```javascript
const ok = ParseEverything.verifyWebhookSignature(
  rawBodyString,
  req.headers['x-parse-signature'],
  process.env.PARSE_WEBHOOK_SECRET
);
```

---

## Manual Publish to npm

```bash
cd AD/04_sdks_and_packages/nodejs_npm
npm test
npm login
npm publish --access public
```
