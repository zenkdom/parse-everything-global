# Release v2.0.0 — Cloud Browser CDP Cluster (`browser.parse-everything.com`) & Unified SDKs

**Tag:** `v2.0.0`  
**Date:** December 2026  
**Target:** Python SDK (PyPI), Node.js SDK (npm), PHP Client (Packagist), n8n Community Node, OpenAPI Spec & Documentation

---

## What's New in v2.0.0

- **Cloud Browser & CDP Support Across All SDKs**:
  Added native helpers for `https://browser.parse-everything.com` (`createBrowserSession`, `listBrowserSessions`, `closeBrowserSession`, `/v1/page/scrape`, and `wss://.../connect` / `/cdp/:id` WebSocket CDP URL builders) using unified Parse Everything credentials & credits (`50 credits` per CDP attach or browser scrape, `0` on failure).
- **Webhook HMAC-SHA256 Verification Helpers**:
  Added timing-safe signature verification (`X-Parse-Signature: sha256=<hex>`) in Python, Node.js, and PHP clients.
- **TypeScript & Field Alignment Fixes**:
  Aligned `cleaned_text`, `wait_for_selector`, `proxy`, `bypass_akamai`, `quota`, and `session` across TypeScript `.d.ts`, LangChain DocumentLoader, OpenAPI schema, and docs.
- **Complete n8n Community Node Package**:
  Added `ParseEverythingApi.credentials.ts`, SVG node icon, `tsconfig.json`, and operations for Batch API & Cloud Browser (`/v1/page/scrape`, `/v1/sessions`).

---

# Release v1.1.4 — Official Support Contact & Package Metadata Update

**Tag:** `v1.1.4`  
**Date:** November 2026  
**Target:** Python SDK (PyPI), Node.js SDK (npm), PHP Client (Packagist), n8n Community Node, OpenAPI Spec & Documentation

---

## 🔄 What's New in v1.1.4

- **Official Support Contact Migration:**
  Updated package author/support contact metadata and OpenAPI specifications across all SDKs, integrations, and repositories to `support@parse-everything.com`.
- **Synchronized SDK Versions & User-Agent Headers:**
  Aligned `v1.1.4` version identifiers and `User-Agent` headers across Python (`parse-everything`), Node.js (`parse-everything`), PHP (`parse-everything/client`), and n8n (`n8n-nodes-parse-everything`).

---

# Release v1.1.3 — Default US Geo-Routing & Dynamic Browser Rendering

**Tag:** `v1.1.3`  
**Date:** November 2026  
**Target:** Python SDK (PyPI), Node.js SDK (npm), PHP Client (Packagist), n8n Community Node, Documentation & Examples

---

## 🚀 What's New in v1.1.3

- **Default `render_js: true` across all client SDKs:**
  Many modern websites, single-page applications (SPAs), and anti-bot challenges (Cloudflare Turnstile, DataDome, Akamai) require JavaScript DOM execution to render content or solve verification tokens. In v1.1.3, `render_js` defaults to `true` across the Python, Node.js, PHP, and n8n clients so targets resolve immediately out of the box without manual tweaking.
- **Default `country_code: 'US'`:**
  Routing through high-reputation US residential / datacenter IP pools is now standard across all clients, ensuring maximum success rates and avoiding geo-blocking.
- **n8n Node Community Update:**
  The `ParseEverything` n8n node now defaults `renderJs` to `true` and `countryCode` to `US`.

---

# Release v1.1.2 — Unified Auto-Detect Anti-Bot Engine & Modernized SDKs

**Tag:** `v1.1.2`  
**Date:** November 2026  
**Target:** API Backend, Python SDK (PyPI), Node.js SDK (npm), PHP Client (Packagist), Documentation & Examples

---

## 🚀 Summary of Changes

In this release, all documentation, SDK interfaces, and code examples have been upgraded to the modern **Unified `auto_detect` Engine**. The legacy `bypass_cloudflare` and `bypass_akamai` parameters have been officially deprecated in favor of an autonomous anti-bot detection and escalation pipeline.

### 1. Autonomous Anti-Bot Engine (`auto_detect: true`)
- **Zero Configuration Needed:** You no longer need to know which anti-bot provider protects a website before making a request. The engine autonomously detects Cloudflare (Turnstile, Managed Challenge, WAF 5s Shield), Akamai BMP, DataDome, PerimeterX / HUMAN, and DDoS-Guard.
- **Two-Stage Intelligent Escalation:**
  1. *Sub-300ms TLS Fast-Path:* Simulates authentic Google Chrome 120+ JA3/JA4 fingerprints and HTTP/2 pseudo-header frames via `curl_cffi`.
  2. *Headless Stealth Escalation:* If an interactive Turnstile or CAPTCHA challenge is detected, the request automatically escalates to a stealth browser cluster with Turnstile solving.
- **Anti-Bot Clearance Sessions (`use_session: true`):**
  - Solved `cf_clearance` cookies and session credentials are systematically cached and reused for subsequent queries against the same domain, slashing latency down to **0.1s – 0.3s**.

### 2. 100% Backward Compatibility Guaranteed
- The API backend continues to accept `bypass_cloudflare` (and `bypass_akamai`) without errors. Existing client scripts, Zapier webhooks, and legacy integrations will continue to function seamlessly.

---

## 📦 Client SDK Updates (v1.1.2)

### Python SDK (`pip install parse-everything>=1.1.2`)
- `bypass_cloudflare` is now optional (`None` by default) and will not be sent unless explicitly passed.
- `auto_detect: bool = True` is the standard anti-bot resolution path.
```python
from parse_everything import ParseEverything

client = ParseEverything("pe_live_YOUR_API_KEY")
res = client.scrape(
    target_url="https://example.com/protected",
    auto_detect=True,  # Default: automatically solves Cloudflare, Akamai, DataDome
    selectors={"title": "h1"}
)
print(res["data"]["http_status"], res["data"]["page_title"])
```

### Node.js / TypeScript SDK (`npm install parse-everything@1.1.2`)
- Updated TypeScript types (`index.d.ts`) marking `bypass_cloudflare` as `@deprecated`.
- Native type support for `auto_detect?: boolean`.
```javascript
const { ParseEverything } = require('parse-everything');
const client = new ParseEverything('pe_live_YOUR_API_KEY');

const res = await client.scrape({
    target_url: 'https://example.com/protected',
    auto_detect: true
});
console.log(res.data.page_title);
```

### PHP SDK (`composer require parse-everything/client:^1.1.2`)
- Updated usage examples and documentation to reflect `auto_detect`.
```php
use ParseEverything\Client;

$client = new Client('pe_live_YOUR_API_KEY');
$res = $client->scrape([
    'target_url' => 'https://example.com/protected',
    'auto_detect' => true
]);
echo $res['data']['page_title'];
```

---

## 📝 Updated Documentation & Tutorials
- **`README.md`**: All quickstarts and SDK snippets now use `auto_detect: true`.
- **API Reference**: `POST /api/v1/extract` and GET query parameter samples standardized.
- **Guides & Articles**: Updated Habr tutorial, Zillow Turnstile walkthrough, and Reddit/HN launch kits.
- **RapidAPI OpenAPI Spec**: `rapidapi_openapi.json` examples refreshed.
