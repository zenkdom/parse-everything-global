/**
 * Parse Everything — Official Node.js & TypeScript SDK (v2.0.0)
 * Scraping API (https://parse-everything.com) & Cloud Browser CDP Cluster (https://browser.parse-everything.com)
 */

const crypto = require('crypto');

class ParseEverythingError extends Error {
  constructor(message, statusCode = null, responseBody = null) {
    super(message);
    this.name = 'ParseEverythingError';
    this.statusCode = statusCode;
    this.responseBody = responseBody;
  }
}

class ParseEverything {
  /**
   * @param {string} apiKey - Your unified Parse Everything API key (starts with pe_live_)
   * @param {object} [options]
   * @param {string} [options.baseUrl='https://parse-everything.com']
   * @param {string} [options.browserUrl='https://browser.parse-everything.com']
   */
  constructor(apiKey, options = {}) {
    if (!apiKey || !String(apiKey).trim()) {
      throw new Error('API key is required. Get 10,000 free credits at https://parse-everything.com');
    }
    this.apiKey = String(apiKey).trim();
    this.baseUrl = (options.baseUrl || 'https://parse-everything.com').replace(/\/+$/, '');
    this.browserUrl = (options.browserUrl || 'https://browser.parse-everything.com').replace(/\/+$/, '');
    this.userAgent = 'ParseEverything-NodeSDK/2.1.0';
  }

  async _request(url, { method = 'GET', body = undefined, errorPrefix = 'API Error', binary = false } = {}) {
    const headers = {
      Authorization: `Bearer ${this.apiKey}`,
      'User-Agent': this.userAgent,
      Accept: binary ? '*/*' : 'application/json',
    };
    const fetchOpts = { method, headers };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      fetchOpts.body = JSON.stringify(body);
    }

    const res = await fetch(url, fetchOpts);
    if (binary && res.ok) {
      return Buffer.from(await res.arrayBuffer());
    }

    const raw = await res.text();
    let parsed = null;
    try {
      parsed = raw ? JSON.parse(raw) : {};
    } catch {
      parsed = null;
    }

    if (!res.ok) {
      const msg = parsed?.reason || parsed?.message || parsed?.error || parsed?.detail || raw || res.statusText;
      throw new ParseEverythingError(`${errorPrefix} (${res.status}): ${msg}`, res.status, raw);
    }

    return parsed ?? {};
  }

  // ------------------------------------------------------------------
  // Scraping REST API (parse-everything.com)
  // ------------------------------------------------------------------

  /**
   * Extract HTML, cleaned text, or CSS selectors from any target URL.
   * TLS core: 10 credits | render_js / Turnstile: 50 credits | Failure / block: 0 credits.
   */
  async scrape(params) {
    const targetUrl = params?.target_url || params?.url;
    if (!targetUrl) {
      throw new Error('params.target_url (or params.url) is required');
    }

    const payload = {
      render_js: true,
      country_code: 'US',
      auto_detect: true,
      ...params,
      target_url: targetUrl,
      method: (params?.method || 'GET').toUpperCase(),
    };

    return this._request(`${this.baseUrl}/api/v1/extract`, {
      method: 'POST',
      body: payload,
      errorPrefix: 'API Error',
    });
  }

  async get(targetUrl, options = {}) {
    return this.scrape({ target_url: targetUrl, method: 'GET', ...options });
  }

  async post(targetUrl, body = null, options = {}) {
    return this.scrape({ target_url: targetUrl, method: 'POST', body, ...options });
  }

  async put(targetUrl, body = null, options = {}) {
    return this.scrape({ target_url: targetUrl, method: 'PUT', body, ...options });
  }

  async delete(targetUrl, options = {}) {
    return this.scrape({ target_url: targetUrl, method: 'DELETE', ...options });
  }

  async batch(targetUrls, options = {}) {
    return this._request(`${this.baseUrl}/api/v1/batch`, {
      method: 'POST',
      body: {
        render_js: true,
        country_code: 'US',
        ...options,
        target_urls: targetUrls,
      },
      errorPrefix: 'Batch Error',
    });
  }

  async getBatch(batchId) {
    return this._request(`${this.baseUrl}/api/v1/batch/${encodeURIComponent(batchId)}`, {
      method: 'GET',
      errorPrefix: 'Batch Poll Error',
    });
  }

  async getBatchStatus(batchId) {
    return this.getBatch(batchId);
  }

  // ------------------------------------------------------------------
  // Cloud Browser & CDP Cluster (browser.parse-everything.com)
  // ------------------------------------------------------------------

  getCdpUrl(options = {}) {
    const wsBase = this.browserUrl.replace(/^https:/i, 'wss:').replace(/^http:/i, 'ws:');
    const path = options.sessionId
      ? `/cdp/${encodeURIComponent(options.sessionId)}`
      : '/connect';
    const qs = new URLSearchParams({ token: this.apiKey });
    if (options.stealth !== undefined) qs.set('stealth', options.stealth ? 'true' : 'false');
    if (options.persistent !== undefined) qs.set('persistent', options.persistent ? 'true' : 'false');
    if (options.proxy) qs.set('proxy', options.proxy);
    return `${wsBase}${path}?${qs.toString()}`;
  }

  async createBrowserSession(options = {}) {
    return this._request(`${this.browserUrl}/v1/sessions`, {
      method: 'POST',
      body: options || {},
      errorPrefix: 'Browser Session Error',
    });
  }

  async listBrowserSessions() {
    return this._request(`${this.browserUrl}/v1/sessions`, {
      method: 'GET',
      errorPrefix: 'Browser Session List Error',
    });
  }

  async getBrowserSession(sessionId) {
    return this._request(`${this.browserUrl}/v1/sessions/${encodeURIComponent(sessionId)}`, {
      method: 'GET',
      errorPrefix: 'Browser Session Error',
    });
  }

  async closeBrowserSession(sessionId) {
    return this._request(`${this.browserUrl}/v1/sessions/${encodeURIComponent(sessionId)}`, {
      method: 'DELETE',
      errorPrefix: 'Browser Session Close Error',
    });
  }

  async scrapePage(options) {
    if (!options?.url) {
      throw new Error('options.url is required for scrapePage()');
    }
    return this._request(`${this.browserUrl}/v1/page/scrape`, {
      method: 'POST',
      body: {
        timeout: 30000,
        extractText: true,
        ...options,
      },
      errorPrefix: 'Browser Scrape Error',
    });
  }

  _buildScreenshotRequest(options, urlField = 'target_url') {
    const targetUrl = options?.target_url || options?.url;
    if (!targetUrl) {
      throw new Error('options.target_url (or options.url) is required for screenshot');
    }
    const responseType = (options.response_type || options.responseType || 'json').toLowerCase();
    const payload = {
      format: 'png',
      full_page: false,
      width: 1280,
      height: 800,
      ...options,
      [urlField]: targetUrl,
      response_type: responseType,
    };
    return {
      payload,
      binary: responseType === 'binary',
    };
  }

  /**
   * Capture a full-page, viewport, or CSS element screenshot via parse-everything.com (/api/v1/screenshot).
   * Returns ScreenshotResponse JSON by default, or Buffer when response_type / responseType is 'binary'.
   */
  async screenshot(options) {
    const { payload, binary } = this._buildScreenshotRequest(options, 'target_url');
    return this._request(`${this.baseUrl}/api/v1/screenshot`, {
      method: 'POST',
      body: payload,
      errorPrefix: 'Screenshot Error',
      binary,
    });
  }

  /**
   * Capture a Chromium screenshot directly on browser.parse-everything.com (/v1/page/screenshot).
   * Returns ScreenshotResponse JSON by default, or Buffer when responseType / response_type is 'binary'.
   */
  async screenshotPage(options) {
    const { payload, binary } = this._buildScreenshotRequest(options, 'url');
    return this._request(`${this.browserUrl}/v1/page/screenshot`, {
      method: 'POST',
      body: {
        timeout: 30000,
        ...payload,
      },
      errorPrefix: 'Browser Screenshot Error',
      binary,
    });
  }

  // ------------------------------------------------------------------
  // Unified Account Settings, Logs & Webhooks
  // ------------------------------------------------------------------

  async getAccountSettings() {
    return this._request(`${this.baseUrl}/api/settings.php`, {
      method: 'GET',
      errorPrefix: 'Settings Error',
    });
  }

  async updateAccountSettings(settings) {
    return this._request(`${this.baseUrl}/api/settings.php`, {
      method: 'POST',
      body: settings || {},
      errorPrefix: 'Settings Update Error',
    });
  }

  async getLogs(limit = 30, offset = 0) {
    const qs = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    return this._request(`${this.baseUrl}/api/v1/logs.php?${qs.toString()}`, {
      method: 'GET',
      errorPrefix: 'Logs Error',
    });
  }

  static verifyWebhookSignature(rawBody, signatureHeader, webhookSecret) {
    if (!signatureHeader || !webhookSecret) return false;
    const expected =
      'sha256=' +
      crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');
    const a = Buffer.from(expected, 'utf8');
    const b = Buffer.from(String(signatureHeader).trim(), 'utf8');
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
}

module.exports = { ParseEverything, ParseEverythingError };
