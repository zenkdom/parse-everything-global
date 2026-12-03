const assert = require('assert');
const crypto = require('crypto');
const { ParseEverything } = require('./index');

console.log('Testing ParseEverything Node.js SDK v2.1.0...');

const client = new ParseEverything('pe_live_test_key_123');
assert.strictEqual(client.apiKey, 'pe_live_test_key_123');
assert.strictEqual(client.baseUrl, 'https://parse-everything.com');
assert.strictEqual(client.browserUrl, 'https://browser.parse-everything.com');
assert.strictEqual(client.userAgent, 'ParseEverything-NodeSDK/2.1.0');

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

(async () => {
  await assert.rejects(() => client.screenshot({}), /target_url.*required/i);
  await assert.rejects(() => client.screenshotPage({}), /target_url.*required/i);

  const origFetch = global.fetch;
  try {
    const calls = [];
    global.fetch = async (url, opts) => {
      calls.push({ url, opts, body: opts.body ? JSON.parse(opts.body) : null });
      if (calls[calls.length - 1].body?.response_type === 'binary') {
        const buf = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
        return {
          ok: true,
          status: 200,
          arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
        };
      }
      return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify({ status: 'success', format: 'webp', image_base64: 'QUJD' }),
      };
    };

    const jsonShot = await client.screenshot({
      target_url: 'https://example.com',
      format: 'webp',
      full_page: true,
      dark_mode: true,
    });
    assert.strictEqual(jsonShot.format, 'webp');
    assert.strictEqual(calls[0].url, 'https://parse-everything.com/api/v1/screenshot');
    assert.strictEqual(calls[0].body.target_url, 'https://example.com');
    assert.strictEqual(calls[0].body.full_page, true);

    const binShot = await client.screenshotPage({
      url: 'https://example.com',
      format: 'png',
      responseType: 'binary',
    });
    assert.ok(Buffer.isBuffer(binShot));
    assert.deepStrictEqual(Array.from(binShot), [0x89, 0x50, 0x4e, 0x47]);
    assert.strictEqual(calls[1].url, 'https://browser.parse-everything.com/v1/page/screenshot');
    assert.strictEqual(calls[1].body.url, 'https://example.com');
  } finally {
    global.fetch = origFetch;
  }

  console.log('All Node.js SDK v2.1.0 unit tests passed!');
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
