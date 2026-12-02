import os
import sys
import unittest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from parse_everything import ParseEverything, ParseEverythingError


class TestParseEverythingClient(unittest.TestCase):
    def test_client_init(self):
        client = ParseEverything("pe_live_test_key_123")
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


if __name__ == "__main__":
    unittest.main()
