# parse-everything

[![npm version](https://img.shields.io/badge/npm-v2.1.1-red.svg)](https://www.npmjs.com/package/parse-everything)
[![Free Credits](https://img.shields.io/badge/Free%20Tier-10%2C000%20Credits-green.svg)](https://parse-everything.com)
[![Cloud Browser](https://img.shields.io/badge/Cloud%20Browser-Playwright%20CDP-blueviolet.svg)](https://browser.parse-everything.com)

Official Node.js and TypeScript SDK for [Parse Everything](https://parse-everything.com) & [Cloud Browser](https://browser.parse-everything.com) — Anti-Bot Scraping API, Web Screenshot API, and Remote Headless Chromium CDP Cluster.

- **Fast TLS Core (`render_js: false`)**: `10 credits` per successful extraction (HTTP 200–399).
- **Full Chromium Render (`render_js: true`) / Web Screenshot API / Cloud Browser CDP**: `50 credits` per successful extraction or screenshot.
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

### 3. Web Screenshot API (`/api/v1/screenshot` & `/v1/page/screenshot`)

```typescript
import fs from 'node:fs';

// JSON response with metadata + base64 image
const shot = await client.screenshot({
  target_url: 'https://example.com',
  format: 'webp',
  full_page: true,
  dark_mode: true,
  block_ads: true,
  hide_selectors: ['.cookie-banner'],
});
console.log(shot.width, shot.height, shot.size_bytes);

// Direct binary Buffer (PNG / JPEG / WebP) via Cloud Browser
const pngBuffer = await client.screenshotPage({
  url: 'https://example.com',
  format: 'png',
  device_scale_factor: 2,
  responseType: 'binary',
});
fs.writeFileSync('hero.png', pngBuffer);
```

### 4. Verify Webhook HMAC Signature (`X-Parse-Signature`)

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
