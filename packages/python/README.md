# Parse Everything — Python SDK

[![PyPI version](https://img.shields.io/badge/pypi-v2.1.1-blue.svg)](https://pypi.org/project/parse-everything/)
[![Free Credits](https://img.shields.io/badge/Free%20Tier-10%2C000%20Credits-green.svg)](https://parse-everything.com)
[![Cloud Browser](https://img.shields.io/badge/Cloud%20Browser-Playwright%20CDP-blueviolet.svg)](https://browser.parse-everything.com)
[![Python Versions](https://img.shields.io/badge/python-3.8%2B-blue.svg)](https://pypi.org/project/parse-everything/)

Official lightweight Python client for [Parse Everything](https://parse-everything.com) & [Cloud Browser](https://browser.parse-everything.com) — Enterprise Web Scraping API, Web Screenshot API, and Remote Headless Chromium CDP Cluster.

- **Fast TLS Core (`render_js=False`)**: `10 credits` per HTTP 200–399 extraction.
- **Full Chromium Render (`render_js=True`) / Web Screenshot API / Cloud Browser CDP**: `50 credits` per successful render or screenshot.
- **Zero-Risk Policy**: Failed, blocked, or unreachable requests always cost **0 credits**.

---

## Quick Install

```bash
pip install parse-everything
```

*(Zero heavy external dependencies. Uses Python standard library.)*

---

## Usage Examples

### 1. Single URL Scraping (`/api/v1/extract`)

```python
from parse_everything import ParseEverything

client = ParseEverything(api_key="pe_live_YOUR_API_KEY")

result = client.scrape(
    target_url="https://parse-everything.com/demo/cloudflare",
    country_code="US",
    render_js=True,
    selectors={"heading": "h1", "price": ".price"},
)

print("HTTP Status:", result["data"]["http_status"])
print("Title:", result["data"]["page_title"])
print("Selectors:", result["data"]["selectors_data"])
```

### 2. Clean Text Extraction (`cleaned_text`)

```python
result = client.scrape(
    target_url="https://example.com/article",
    extract_text=True,
    render_js=False,  # Fast 10-credit TLS mode
)

print(result["data"]["cleaned_text"])
```

### 3. Cloud Browser: One-Shot Render & Playwright CDP (`browser.parse-everything.com`)

```python
# Option A: Direct REST browser render (/v1/page/scrape)
page = client.scrape_browser(
    url="https://example.com",
    wait_for_selector="h1",
    extract_text=True,
)
print(page["page_title"], page["cleaned_text"])

# Option B: Connect Playwright Sync/Async via WebSocket CDP
cdp_ws = client.cdp_url(stealth=True, persistent=False)
# -> pass cdp_ws into playwright: p.chromium.connect_over_cdp(cdp_ws)

# Option C: Managed named session lifecycle
sess = client.create_browser_session(session_id="my-profile-1", persistent=True, stealth=True)
print("Attach CDP:", client.cdp_url(session_id=sess["sessionId"]))
client.close_browser_session(sess["sessionId"])
```

### 4. Web Screenshot API (`/api/v1/screenshot` & `/v1/page/screenshot`)

```python
# JSON response with metadata + base64 image (also writes to file if save_to is set)
shot = client.screenshot(
    target_url="https://example.com",
    format="webp",
    full_page=True,
    dark_mode=True,
    block_ads=True,
    hide_selectors=[".cookie-banner"],
    save_to="page.webp",
)
print(shot["width"], shot["height"], shot["size_bytes"])

# Direct binary bytes (PNG / JPEG / WebP) via Cloud Browser
png_bytes = client.screenshot_browser(
    url="https://example.com",
    format="png",
    device_scale_factor=2,
    response_type="binary",
)
with open("hero.png", "wb") as f:
    f.write(png_bytes)
```

### 5. Asynchronous Batch Scraping (Up to 100 URLs)

```python
batch_job = client.batch(
    target_urls=[
        "https://example.com/page1",
        "https://example.com/page2",
    ],
    webhook_url="https://your-server.com/webhooks/parse",
)
status = client.get_batch(batch_job["batch_id"])
print(f"Progress: {status['progress_percent']}%")
```

### 6. Verify Outbound Webhook Signatures (`X-Parse-Signature`)

```python
is_valid = ParseEverything.verify_webhook_signature(
    raw_body=request_body_bytes,
    header_signature=request_headers.get("X-Parse-Signature", ""),
    webhook_secret="whsec_your_secret",
)
```
