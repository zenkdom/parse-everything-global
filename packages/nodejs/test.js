const assert = require('assert');
const crypto = require('crypto');
const { ParseEverything } = require('./index');

console.log('Testing ParseEverything Node.js SDK v2.0.0...');

const client = new ParseEverything('pe_live_test_key_123');
assert.strictEqual(client.apiKey, 'pe_live_test_key_123');
assert.strictEqual(client.baseUrl, 'https://parse-everything.com');
assert.strictEqual(client.browserUrl, 'https://browser.parse-everything.com');

assert.throws(() => {
  new ParseEverything('');
}, /API key is required/);

const defaultWs = client.getCdpUrl({ stealth: true, persistent: false });
assert.ok(defaultWs.startsWith('wss://browser.parse-everything.com/connect?'));
assert.ok(defaultWs.includes('token=pe_live_test_key_123'));
assert.ok(defaultWs.includes('stealth=true'));
assert.ok(defaultWs.includes('persistent=false'));

const namedWs = client.getCdpUrl({ sessionId: 'bot-1' });
assert.ok(namedWs.startsWith('wss://browser.parse-everything.com/cdp/bot-1?'));

const secret = 'whsec_test_secret';
const raw = JSON.stringify({ event: 'browser.scrape_completed' });
const sig = 'sha256=' + crypto.createHmac('sha256', secret).update(raw).digest('hex');
assert.strictEqual(ParseEverything.verifyWebhookSignature(raw, sig, secret), true);
assert.strictEqual(ParseEverything.verifyWebhookSignature(raw, sig + 'x', secret), false);

console.log('All Node.js SDK v2.0.0 unit tests passed!');
