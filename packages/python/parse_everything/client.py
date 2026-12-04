import base64
import hashlib
import hmac
import json
import os
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, List, Optional, Tuple, Union


class ParseEverythingError(Exception):
    """Base exception for Parse Everything API errors."""

    def __init__(self, message: str, status_code: Optional[int] = None, response_body: Optional[str] = None):
        super().__init__(message)
        self.status_code = status_code
        self.response_body = response_body


class ParseEverything:
    """
    Official Python client for Parse Everything (Scraping API + Cloud Browser Cluster).

    Usage:
        from parse_everything import ParseEverything
        client = ParseEverything(api_key="pe_live_...")
        res = client.scrape("https://example.com")
        print(res["data"]["page_title"])
    """

    USER_AGENT = "ParseEverything-PythonSDK/2.1.1"

    def __init__(
        self,
        api_key: str,
        base_url: str = "https://parse-everything.com",
        browser_url: str = "https://browser.parse-everything.com",
    ):
        if not api_key or not str(api_key).strip():
            raise ValueError("api_key is required. Get 10,000 free credits at https://parse-everything.com")
        self.api_key = str(api_key).strip()
        self.base_url = base_url.rstrip("/")
        self.browser_url = browser_url.rstrip("/")

    def _request(
        self,
        url: str,
        method: str = "GET",
        payload: Optional[Dict[str, Any]] = None,
        timeout: int = 45,
        error_prefix: str = "API Error",
        expect_binary: bool = False,
    ) -> Any:
        headers = {
            "Authorization": f"Bearer {self.api_key}",
            "User-Agent": self.USER_AGENT,
            "Accept": "*/*" if expect_binary else "application/json",
        }
        data_bytes = None
        if payload is not None:
            headers["Content-Type"] = "application/json"
            data_bytes = json.dumps(payload).encode("utf-8")

        req = urllib.request.Request(url, data=data_bytes, headers=headers, method=method.upper())
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                raw_bytes = resp.read()
                if expect_binary:
                    return raw_bytes
                raw = raw_bytes.decode("utf-8", errors="replace")
                return json.loads(raw) if raw else {}
        except urllib.error.HTTPError as e:
            body_resp = e.read().decode("utf-8", errors="replace")
            try:
                err_json = json.loads(body_resp)
                msg = (
                    err_json.get("reason")
                    or err_json.get("message")
                    or err_json.get("error")
                    or err_json.get("detail")
                    or str(e)
                )
            except Exception:
                msg = body_resp or str(e)
            raise ParseEverythingError(f"{error_prefix} ({e.code}): {msg}", status_code=e.code, response_body=body_resp)
        except Exception as e:
            raise ParseEverythingError(f"Request failed: {str(e)}")

    # ------------------------------------------------------------------
    # Scraping REST API (parse-everything.com)
    # ------------------------------------------------------------------

    def scrape(
        self,
        target_url: str,
        render_js: bool = True,
        bypass_cloudflare: Optional[bool] = None,
        bypass_akamai: Optional[bool] = None,
        country_code: str = "US",
        extract_text: bool = False,
        selectors: Optional[Union[Dict[str, str], str]] = None,
        custom_headers: Optional[Dict[str, str]] = None,
        cookies: Optional[Dict[str, str]] = None,
        proxy: Optional[str] = None,
        timeout: int = 40,
        method: str = "GET",
        body: Optional[Any] = None,
        post_data: Optional[Any] = None,
        auto_detect: bool = True,
        wait_for_selector: Optional[str] = None,
        session_id: Optional[str] = None,
        use_session: Optional[bool] = None,
        fresh_session: Optional[bool] = None,
        webhook_url: Optional[str] = None,
    ) -> Dict[str, Any]:
        """
        Extract HTML, cleaned text, or CSS selectors from any target URL.
        TLS core costs 10 credits; render_js / Turnstile costs 50 credits; failures cost 0 credits.
        """
        target_method = (method or "GET").strip().upper()
        target_body = body if body is not None else post_data

        payload: Dict[str, Any] = {
            "target_url": target_url,
            "method": target_method,
            "render_js": render_js,
            "auto_detect": auto_detect,
            "country_code": country_code,
            "extract_text": extract_text,
            "timeout": timeout,
        }
        if bypass_cloudflare is not None:
            payload["bypass_cloudflare"] = bypass_cloudflare
        if bypass_akamai is not None:
            payload["bypass_akamai"] = bypass_akamai
        if target_body is not None:
            payload["body"] = target_body
        if selectors:
            payload["selectors"] = selectors
        if wait_for_selector:
            payload["wait_for_selector"] = wait_for_selector
        if custom_headers:
            payload["custom_headers"] = custom_headers
        if cookies:
            payload["cookies"] = cookies
        if proxy:
            payload["proxy"] = proxy
        if session_id:
            payload["session_id"] = session_id
        if use_session is not None:
            payload["use_session"] = use_session
        if fresh_session is not None:
            payload["fresh_session"] = fresh_session
        if webhook_url:
            payload["webhook_url"] = webhook_url

        return self._request(
            f"{self.base_url}/api/v1/extract",
            method="POST",
            payload=payload,
            timeout=timeout + 10,
            error_prefix="API Error",
        )

    def get(self, url: str, **kwargs: Any) -> Dict[str, Any]:
        """Convenience helper for GET extraction."""
        return self.scrape(target_url=url, method="GET", **kwargs)

    def post(
        self, url: str, data: Optional[Any] = None, json_body: Optional[Any] = None, **kwargs: Any
    ) -> Dict[str, Any]:
        """Convenience helper for POST extraction with body forwarding."""
        payload_body = json_body if json_body is not None else data
        return self.scrape(target_url=url, method="POST", body=payload_body, **kwargs)

    def put(
        self, url: str, data: Optional[Any] = None, json_body: Optional[Any] = None, **kwargs: Any
    ) -> Dict[str, Any]:
        """Convenience helper for PUT extraction with body forwarding."""
        payload_body = json_body if json_body is not None else data
        return self.scrape(target_url=url, method="PUT", body=payload_body, **kwargs)

    def delete(self, url: str, **kwargs: Any) -> Dict[str, Any]:
        """Convenience helper for DELETE extraction."""
        return self.scrape(target_url=url, method="DELETE", **kwargs)

    def batch(
        self,
        target_urls: List[str],
        render_js: bool = True,
        country_code: str = "US",
        webhook_url: Optional[str] = None,
    ) -> Dict[str, Any]:
        """Submit a batch of up to 100 URLs for asynchronous extraction."""
        payload: Dict[str, Any] = {
            "target_urls": target_urls,
            "render_js": render_js,
            "country_code": country_code,
        }
        if webhook_url:
            payload["webhook_url"] = webhook_url

        return self._request(
            f"{self.base_url}/api/v1/batch",
            method="POST",
            payload=payload,
            timeout=30,
            error_prefix="Batch Error",
        )

    def get_batch(self, batch_id: str) -> Dict[str, Any]:
        """Poll progress and results for a batch job."""
        return self._request(
            f"{self.base_url}/api/v1/batch/{urllib.parse.quote(batch_id, safe='')}",
            method="GET",
            timeout=20,
            error_prefix="Batch poll failed",
        )

    def get_batch_status(self, batch_id: str) -> Dict[str, Any]:
        """Alias for get_batch()."""
        return self.get_batch(batch_id)

    # ------------------------------------------------------------------
    # Cloud Browser & CDP Cluster (browser.parse-everything.com)
    # ------------------------------------------------------------------

    def cdp_url(
        self,
        session_id: Optional[str] = None,
        stealth: Optional[bool] = None,
        persistent: Optional[bool] = None,
        proxy: Optional[str] = None,
    ) -> str:
        """Build WebSocket CDP connection URL for Playwright/Puppeteer."""
        ws_base = (
            self.browser_url.replace("https://", "wss://", 1).replace("http://", "ws://", 1)
        )
        path = f"/cdp/{urllib.parse.quote(session_id, safe='')}" if session_id else "/connect"
        params: List[Tuple[str, str]] = [("token", self.api_key)]
        if stealth is not None:
            params.append(("stealth", "true" if stealth else "false"))
        if persistent is not None:
            params.append(("persistent", "true" if persistent else "false"))
        if proxy:
            params.append(("proxy", proxy))
        return f"{ws_base}{path}?{urllib.parse.urlencode(params)}"

    def create_browser_session(
        self,
        session_id: Optional[str] = None,
        proxy_server: Optional[str] = None,
        proxy_bypass_list: Optional[str] = None,
        persistent: Optional[bool] = None,
        stealth: Optional[bool] = None,
        headless: Optional[bool] = None,
        window_size: Optional[Dict[str, int]] = None,
        user_agent: Optional[str] = None,
        extra_args: Optional[List[str]] = None,
    ) -> Dict[str, Any]:
        """Spawn or claim a pre-warmed remote Chromium CDP session."""
        payload: Dict[str, Any] = {}
        if session_id:
            payload["sessionId"] = session_id
        if proxy_server:
            payload["proxyServer"] = proxy_server
        if proxy_bypass_list:
            payload["proxyBypassList"] = proxy_bypass_list
        if persistent is not None:
            payload["persistent"] = persistent
        if stealth is not None:
            payload["stealth"] = stealth
        if headless is not None:
            payload["headless"] = headless
        if window_size is not None:
            payload["windowSize"] = window_size
        if user_agent:
            payload["userAgent"] = user_agent
        if extra_args:
            payload["extraArgs"] = extra_args

        return self._request(
            f"{self.browser_url}/v1/sessions",
            method="POST",
            payload=payload,
            timeout=30,
            error_prefix="Browser Session Error",
        )

    def list_browser_sessions(self) -> Dict[str, Any]:
        """List active Cloud Browser sessions owned by this account."""
        return self._request(
            f"{self.browser_url}/v1/sessions",
            method="GET",
            timeout=15,
            error_prefix="Browser Session List Error",
        )

    def get_browser_session(self, session_id: str) -> Dict[str, Any]:
        """Fetch live stats for an owned Cloud Browser session."""
        return self._request(
            f"{self.browser_url}/v1/sessions/{urllib.parse.quote(session_id, safe='')}",
            method="GET",
            timeout=15,
            error_prefix="Browser Session Error",
        )

    def close_browser_session(self, session_id: str) -> Dict[str, Any]:
        """Terminate an owned Cloud Browser session."""
        return self._request(
            f"{self.browser_url}/v1/sessions/{urllib.parse.quote(session_id, safe='')}",
            method="DELETE",
            timeout=15,
            error_prefix="Browser Session Close Error",
        )

    def scrape_browser(
        self,
        url: str,
        timeout: int = 30000,
        extract_text: bool = True,
        wait_for_selector: Optional[str] = None,
        selectors: Optional[Dict[str, str]] = None,
        proxy_server: Optional[str] = None,
        stealth: Optional[bool] = None,
    ) -> Dict[str, Any]:
        """
        Execute a one-shot headless Chromium render on browser.parse-everything.com (/v1/page/scrape).
        Costs 50 credits on HTTP 200-399, 0 credits on error/SSRF block.
        """
        payload: Dict[str, Any] = {
            "url": url,
            "timeout": timeout,
            "extractText": extract_text,
        }
        if wait_for_selector:
            payload["waitForSelector"] = wait_for_selector
        if selectors:
            payload["selectors"] = selectors
        if proxy_server:
            payload["proxyServer"] = proxy_server
        if stealth is not None:
            payload["stealth"] = stealth

        return self._request(
            f"{self.browser_url}/v1/page/scrape",
            method="POST",
            payload=payload,
            timeout=max(35, int(timeout / 1000) + 15),
            error_prefix="Browser Scrape Error",
        )

    @staticmethod
    def _build_screenshot_payload(
        target_url: str,
        url_key: str = "target_url",
        format: str = "png",
        quality: int = 85,
        full_page: bool = False,
        width: int = 1280,
        height: int = 800,
        device_scale_factor: float = 1.0,
        is_mobile: bool = False,
        dark_mode: bool = False,
        block_ads: Optional[bool] = None,
        omit_background: bool = False,
        selector: Optional[str] = None,
        wait_for_selector: Optional[str] = None,
        hide_selectors: Optional[List[str]] = None,
        delay_ms: int = 400,
        timeout: int = 30,
        proxy: Optional[str] = None,
        stealth: Optional[bool] = None,
        user_agent: Optional[str] = None,
        response_type: str = "json",
    ) -> Dict[str, Any]:
        clean_url = (target_url or "").strip()
        if not clean_url:
            raise ValueError("target_url (or url) is required for screenshots")

        payload: Dict[str, Any] = {
            url_key: clean_url,
            "format": (format or "png").lower(),
            "quality": int(quality),
            "full_page": bool(full_page),
            "width": int(width),
            "height": int(height),
            "device_scale_factor": float(device_scale_factor),
            "is_mobile": bool(is_mobile),
            "dark_mode": bool(dark_mode),
            "omit_background": bool(omit_background),
            "delay_ms": int(delay_ms),
            "timeout": int(timeout),
            "response_type": (response_type or "json").lower(),
        }
        if block_ads is not None:
            payload["block_ads"] = bool(block_ads)
        if selector:
            payload["selector"] = selector
        if wait_for_selector:
            payload["wait_for_selector"] = wait_for_selector
        if hide_selectors:
            payload["hide_selectors"] = list(hide_selectors)
        if proxy:
            proxy_key = "proxyServer" if url_key == "url" else "proxy"
            payload[proxy_key] = proxy
        if stealth is not None:
            payload["stealth"] = bool(stealth)
        if user_agent:
            payload["user_agent"] = user_agent
        return payload

    @staticmethod
    def _save_screenshot_file(result: Union[Dict[str, Any], bytes], save_to: Optional[str]) -> None:
        if not save_to:
            return
        if isinstance(result, (bytes, bytearray)):
            raw_bytes = bytes(result)
        elif isinstance(result, dict) and result.get("image_base64"):
            raw_bytes = base64.b64decode(result["image_base64"])
        else:
            return
        parent = os.path.dirname(os.path.abspath(save_to))
        if parent and not os.path.isdir(parent):
            os.makedirs(parent, exist_ok=True)
        with open(save_to, "wb") as f:
            f.write(raw_bytes)

    def screenshot(
        self,
        target_url: str,
        format: str = "png",
        quality: int = 85,
        full_page: bool = False,
        width: int = 1280,
        height: int = 800,
        device_scale_factor: float = 1.0,
        is_mobile: bool = False,
        dark_mode: bool = False,
        block_ads: Optional[bool] = None,
        omit_background: bool = False,
        selector: Optional[str] = None,
        wait_for_selector: Optional[str] = None,
        hide_selectors: Optional[List[str]] = None,
        delay_ms: int = 400,
        timeout: int = 30,
        proxy: Optional[str] = None,
        stealth: Optional[bool] = None,
        user_agent: Optional[str] = None,
        response_type: str = "json",
        save_to: Optional[str] = None,
    ) -> Union[Dict[str, Any], bytes]:
        """
        Capture a full-page, viewport, or element screenshot via parse-everything.com (/api/v1/screenshot).
        Costs 50 credits on HTTP 200-399, 0 credits on error/SSRF block.

        When response_type='json' (default), returns metadata + 'image_base64' / 'data_uri'.
        When response_type='binary', returns raw image bytes (PNG, JPEG, or WebP).
        If save_to is specified, automatically writes the rendered image to disk.
        """
        payload = self._build_screenshot_payload(
            target_url=target_url,
            url_key="target_url",
            format=format,
            quality=quality,
            full_page=full_page,
            width=width,
            height=height,
            device_scale_factor=device_scale_factor,
            is_mobile=is_mobile,
            dark_mode=dark_mode,
            block_ads=block_ads,
            omit_background=omit_background,
            selector=selector,
            wait_for_selector=wait_for_selector,
            hide_selectors=hide_selectors,
            delay_ms=delay_ms,
            timeout=timeout,
            proxy=proxy,
            stealth=stealth,
            user_agent=user_agent,
            response_type=response_type,
        )
        expect_binary = payload["response_type"] == "binary"
        result = self._request(
            f"{self.base_url}/api/v1/screenshot",
            method="POST",
            payload=payload,
            timeout=max(40, int(timeout) + 20),
            error_prefix="Screenshot Error",
            expect_binary=expect_binary,
        )
        self._save_screenshot_file(result, save_to)
        return result

    def screenshot_browser(
        self,
        url: str,
        format: str = "png",
        quality: int = 85,
        full_page: bool = False,
        width: int = 1280,
        height: int = 800,
        device_scale_factor: float = 1.0,
        is_mobile: bool = False,
        dark_mode: bool = False,
        block_ads: Optional[bool] = None,
        omit_background: bool = False,
        selector: Optional[str] = None,
        wait_for_selector: Optional[str] = None,
        hide_selectors: Optional[List[str]] = None,
        delay_ms: int = 400,
        timeout: int = 30000,
        proxy_server: Optional[str] = None,
        stealth: Optional[bool] = None,
        user_agent: Optional[str] = None,
        response_type: str = "json",
        save_to: Optional[str] = None,
    ) -> Union[Dict[str, Any], bytes]:
        """
        Capture a Chromium screenshot directly on browser.parse-everything.com (/v1/page/screenshot).
        Costs 50 credits on HTTP 200-399, 0 credits on error/SSRF block.
        """
        payload = self._build_screenshot_payload(
            target_url=url,
            url_key="url",
            format=format,
            quality=quality,
            full_page=full_page,
            width=width,
            height=height,
            device_scale_factor=device_scale_factor,
            is_mobile=is_mobile,
            dark_mode=dark_mode,
            block_ads=block_ads,
            omit_background=omit_background,
            selector=selector,
            wait_for_selector=wait_for_selector,
            hide_selectors=hide_selectors,
            delay_ms=delay_ms,
            timeout=timeout,
            proxy=proxy_server,
            stealth=stealth,
            user_agent=user_agent,
            response_type=response_type,
        )
        expect_binary = payload["response_type"] == "binary"
        result = self._request(
            f"{self.browser_url}/v1/page/screenshot",
            method="POST",
            payload=payload,
            timeout=max(40, int(timeout / 1000) + 20),
            error_prefix="Browser Screenshot Error",
            expect_binary=expect_binary,
        )
        self._save_screenshot_file(result, save_to)
        return result

    # ------------------------------------------------------------------
    # Unified Account Settings, Logs & Webhooks
    # ------------------------------------------------------------------

    def get_account_settings(self) -> Dict[str, Any]:
        """Read unified account profile & Cloud Browser default launch parameters."""
        return self._request(
            f"{self.base_url}/api/settings.php",
            method="GET",
            timeout=15,
            error_prefix="Settings Error",
        )

    def update_account_settings(self, settings: Dict[str, Any]) -> Dict[str, Any]:
        """Update unified account profile & Cloud Browser default launch parameters."""
        return self._request(
            f"{self.base_url}/api/settings.php",
            method="POST",
            payload=settings,
            timeout=15,
            error_prefix="Settings Update Error",
        )

    def get_logs(self, limit: int = 30, offset: int = 0) -> Dict[str, Any]:
        """Fetch paginated request & Cloud Browser execution logs."""
        query = urllib.parse.urlencode({"limit": limit, "offset": offset})
        return self._request(
            f"{self.base_url}/api/v1/logs.php?{query}",
            method="GET",
            timeout=15,
            error_prefix="Logs Error",
        )

    @staticmethod
    def verify_webhook_signature(
        raw_body: Union[bytes, str], header_signature: str, webhook_secret: str
    ) -> bool:
        """Timing-safe HMAC-SHA256 verification for X-Parse-Signature webhooks."""
        if not header_signature or not webhook_secret:
            return False
        body_bytes = raw_body.encode("utf-8") if isinstance(raw_body, str) else raw_body
        expected = "sha256=" + hmac.new(
            webhook_secret.encode("utf-8"), body_bytes, hashlib.sha256
        ).hexdigest()
        return hmac.compare_digest(expected, header_signature.strip())
