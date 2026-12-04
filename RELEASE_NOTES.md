# Release v2.1.1 — SDK, LangChain & OpenAPI Audit Alignment

**Tag:** `v2.1.1`  
**Date:** December 2026  
**Target:** Python SDK (PyPI), Node.js/TS SDK (npm), PHP Client (Packagist), n8n Community Node, LangChain Loader & OpenAPI 3.0 Spec

---

## 🔧 What's Fixed in v2.1.1

- **Python & Node.js/TS SDKs (`2.1.1`)**:
  - Aligned `selectors` parameter typing across Python (`Optional[Union[Dict[str, str], str]]`) and TypeScript (`Record<string, string> | string`) to support both CSS selector dictionaries and JSON-serialized selector strings consistently with `/api/v1/extract`.
  - Updated `User-Agent` and package metadata across `parse-everything` (`PyPI` & `npm`), `parse-everything/client` (`Packagist`), and `n8n-nodes-parse-everything`.
- **LangChain Loader (`ParseEverythingLoader`)**:
  - Added missing `bypass_cloudflare` payload forwarding and explicit handling for `status: "error"` API responses.
- **OpenAPI 3.0 Spec (`openapi.json`)**:
  - Synchronized full `GET /api/v1/extract` query parameter definitions (`method`, `auto_detect`, `selectors`, etc.) with production API behavior.

---

# Release v2.1.0 — Web Screenshot API & Synchronized v2.1.0 SDKs

**Tag:** `v2.1.0`  
**Date:** December 2026  
**Target:** Main API (`/api/v1/screenshot`), Cloud Browser (`/v1/page/screenshot`), Python SDK (PyPI), Node.js/TS SDK (npm), PHP Client (Packagist), n8n Community Node, OpenAPI Spec & Docs

---

## 📸 What's New in v2.1.0

- **Web Screenshot API (`/api/v1/screenshot` & `/v1/page/screenshot`)**:
  Capture crisp full-page, viewport, or CSS selector screenshots (`png`, `jpeg`, `webp`) with dark mode, HiDPI/Retina DPR (`1x–3x`), automatic ad/cookie banner blocking, `hide_selectors`, transparent PNG background, SSRF protection, and `0-credit` guarantee on errors. Supports both base64 JSON metadata and direct binary image streaming (`response_type: "binary"`).
- **Updated Official SDKs (`v2.1.0`)**:
  - **Python SDK (`parse-everything`)**: Added `client.screenshot(...)` and `client.screenshot_browser(...)` with JSON/binary bytes modes and `save_to` file helper.
  - **Node.js & TypeScript SDK (`parse-everything`)**: Added typed `client.screenshot(...)` and `client.screenshotPage(...)` returning `ScreenshotResponse` or binary `Buffer`.
  - **PHP SDK (`parse-everything/client`)**: Added `$client->screenshot(...)` and `$client->screenshotPage(...)` supporting array JSON and raw binary string output.
  - **n8n Community Node (`n8n-nodes-parse-everything`)**: Added **Take Screenshot** operations under both Scraping API and Cloud Browser with binary file output support.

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
