import os
import sys
import unittest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from parse_everything import ParseEverything, ParseEverythingError, __version__


class TestParseEverythingClient(unittest.TestCase):
    def test_client_init(self):
        client = ParseEverything("pe_live_test_key_123")
        self.assertEqual(__version__, "2.1.0")
        self.assertEqual(client.USER_AGENT, "ParseEverything-PythonSDK/2.1.0")
        self.assertEqual(client.api_key, "pe_live_test_key_123")
        self.assertEqual(client.base_url, "https://parse-everything.com")
        self.assertEqual(client.browser_url, "https://browser.parse-everything.com")

    def test_client_init_empty_key(self):
        with self.assertRaises(ValueError):
            ParseEverything("")

    def test_cdp_url_builder(self):
        client = ParseEverything("pe_live_test_key_123")
        default_url = client.cdp_url(stealth=True, persistent=False)
        self.assertTrue(default_url.startswith("wss://browser.parse-everything.com/connect?"))
        self.assertIn("token=pe_live_test_key_123", default_url)
        self.assertIn("stealth=true", default_url)
        self.assertIn("persistent=false", default_url)

        named_url = client.cdp_url(session_id="shop-1")
        self.assertTrue(named_url.startswith("wss://browser.parse-everything.com/cdp/shop-1?"))

    def test_webhook_signature_verification(self):
        secret = "whsec_test_123"
        payload = b'{"event":"browser.scrape_completed"}'
        import hashlib, hmac
        sig = "sha256=" + hmac.new(secret.encode(), payload, hashlib.sha256).hexdigest()
        self.assertTrue(ParseEverything.verify_webhook_signature(payload, sig, secret))
        self.assertFalse(ParseEverything.verify_webhook_signature(payload, sig + "0", secret))

    def test_screenshot_validation(self):
        client = ParseEverything("pe_live_test_key_123")
        with self.assertRaises(ValueError):
            client.screenshot("")
        with self.assertRaises(ValueError):
            client.screenshot_browser("")

    def test_screenshot_json_and_binary(self):
        from unittest.mock import patch

        client = ParseEverything("pe_live_test_key_123")
        with patch.object(client, "_request", return_value={"status": "success", "format": "webp", "image_base64": "QUJD"}) as mock_req:
            res = client.screenshot(
                target_url="https://example.com",
                format="webp",
                full_page=True,
                dark_mode=True,
                block_ads=True,
                hide_selectors=[".cookie-banner"],
            )
            self.assertEqual(res["format"], "webp")
            called_url = mock_req.call_args[0][0]
            kwargs = mock_req.call_args[1]
            self.assertEqual(called_url, "https://parse-everything.com/api/v1/screenshot")
            self.assertEqual(kwargs["method"], "POST")
            self.assertFalse(kwargs["expect_binary"])
            self.assertEqual(kwargs["payload"]["target_url"], "https://example.com")
            self.assertEqual(kwargs["payload"]["full_page"], True)
            self.assertEqual(kwargs["payload"]["dark_mode"], True)
            self.assertEqual(kwargs["payload"]["hide_selectors"], [".cookie-banner"])

        fake_png = b"\x89PNG\r\n\x1a\nTEST"
        with patch.object(client, "_request", return_value=fake_png) as mock_bin:
            raw = client.screenshot_browser(
                url="https://example.com",
                format="png",
                response_type="binary",
                proxy_server="socks5://1.2.3.4:1080",
            )
            self.assertEqual(raw, fake_png)
            called_url = mock_bin.call_args[0][0]
            kwargs = mock_bin.call_args[1]
            self.assertEqual(called_url, "https://browser.parse-everything.com/v1/page/screenshot")
            self.assertTrue(kwargs["expect_binary"])
            self.assertEqual(kwargs["payload"]["url"], "https://example.com")
            self.assertEqual(kwargs["payload"]["proxyServer"], "socks5://1.2.3.4:1080")


if __name__ == "__main__":
    unittest.main()
