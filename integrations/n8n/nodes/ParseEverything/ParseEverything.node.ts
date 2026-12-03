import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  NodeOperationError,
} from 'n8n-workflow';

function parseOptionalJson(raw: string): any {
  const trimmed = (raw || '').trim();
  if (!trimmed) return undefined;
  try {
    return JSON.parse(trimmed);
  } catch {
    return trimmed;
  }
}

export class ParseEverything implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Parse Everything',
    name: 'parseEverything',
    icon: 'file:parseEverything.svg',
    group: ['transform'],
    version: 1,
    subtitle: '={{$parameter["resource"] + ": " + $parameter["operation"]}}',
    description:
      'Capture PNG/JPEG/WebP screenshots or bypass Cloudflare, Akamai & DataDome via Scraping API and Cloud Browser',
    defaults: {
      name: 'Parse Everything',
    },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [
      {
        name: 'parseEverythingApi',
        required: true,
      },
    ],
    properties: [
      {
        displayName: 'Resource',
        name: 'resource',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'Scraping API (parse-everything.com)',
            value: 'scrapingApi',
          },
          {
            name: 'Cloud Browser (browser.parse-everything.com)',
            value: 'cloudBrowser',
          },
        ],
        default: 'scrapingApi',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: {
          show: {
            resource: ['scrapingApi'],
          },
        },
        options: [
          {
            name: 'Extract URL (/api/v1/extract)',
            value: 'extract',
            action: 'Extract a URL with anti-bot bypass',
          },
          {
            name: 'Take Screenshot (/api/v1/screenshot)',
            value: 'screenshot',
            action: 'Capture PNG/JPEG/WebP website screenshot',
          },
          {
            name: 'Submit Batch (/api/v1/batch)',
            value: 'batchCreate',
            action: 'Queue up to 100 URLs asynchronously',
          },
          {
            name: 'Get Batch Status',
            value: 'batchStatus',
            action: 'Poll status of a batch job',
          },
        ],
        default: 'extract',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: {
          show: {
            resource: ['cloudBrowser'],
          },
        },
        options: [
          {
            name: 'Scrape Page in Chromium (/v1/page/scrape)',
            value: 'pageScrape',
            action: 'Render a page in Cloud Browser',
          },
          {
            name: 'Take Screenshot (/v1/page/screenshot)',
            value: 'pageScreenshot',
            action: 'Capture a screenshot in Cloud Browser',
          },
          {
            name: 'Spawn CDP Session (/v1/sessions)',
            value: 'createSession',
            action: 'Spawn a remote Chromium CDP session',
          },
          {
            name: 'List Active Sessions',
            value: 'listSessions',
            action: 'List active Cloud Browser sessions',
          },
          {
            name: 'Close Session',
            value: 'closeSession',
            action: 'Terminate a Cloud Browser session',
          },
        ],
        default: 'pageScrape',
      },

      // ---- Scraping API Extract ----
      {
        displayName: 'Target URL',
        name: 'targetUrl',
        type: 'string',
        default: '',
        placeholder: 'https://protected-site.com',
        required: true,
        displayOptions: {
          show: {
            resource: ['scrapingApi'],
            operation: ['extract'],
          },
        },
        description: 'Public HTTP/HTTPS URL to scrape',
      },
      {
        displayName: 'HTTP Method',
        name: 'method',
        type: 'options',
        options: [
          { name: 'GET', value: 'GET' },
          { name: 'POST', value: 'POST' },
          { name: 'PUT', value: 'PUT' },
          { name: 'DELETE', value: 'DELETE' },
          { name: 'PATCH', value: 'PATCH' },
        ],
        default: 'GET',
        displayOptions: {
          show: {
            resource: ['scrapingApi'],
            operation: ['extract'],
          },
        },
      },
      {
        displayName: 'Render JavaScript',
        name: 'renderJs',
        type: 'boolean',
        default: true,
        displayOptions: {
          show: {
            resource: ['scrapingApi'],
            operation: ['extract', 'batchCreate'],
          },
        },
        description: 'Execute JS via Playwright (50 credits) vs fast TLS Core (10 credits)',
      },
      {
        displayName: 'Extract Clean Text Only',
        name: 'extractText',
        type: 'boolean',
        default: false,
        displayOptions: {
          show: {
            resource: ['scrapingApi'],
            operation: ['extract'],
          },
        },
        description: 'Returns stripped readable text inside cleaned_text',
      },
      {
        displayName: 'Country Code',
        name: 'countryCode',
        type: 'options',
        options: [
          { name: 'United States (US)', value: 'US' },
          { name: 'Germany (DE)', value: 'DE' },
          { name: 'United Kingdom (GB)', value: 'GB' },
          { name: 'France (FR)', value: 'FR' },
          { name: 'Canada (CA)', value: 'CA' },
          { name: 'Japan (JP)', value: 'JP' },
          { name: 'Netherlands (NL)', value: 'NL' },
          { name: 'Singapore (SG)', value: 'SG' },
        ],
        default: 'US',
        displayOptions: {
          show: {
            resource: ['scrapingApi'],
            operation: ['extract', 'batchCreate'],
          },
        },
      },
      {
        displayName: 'Request Body (JSON / Text)',
        name: 'body',
        type: 'string',
        default: '',
        displayOptions: {
          show: {
            resource: ['scrapingApi'],
            operation: ['extract'],
          },
        },
      },
      {
        displayName: 'Additional Options (Scraping API)',
        name: 'scrapingOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
          show: {
            resource: ['scrapingApi'],
            operation: ['extract'],
          },
        },
        options: [
          {
            displayName: 'CSS Selectors (JSON)',
            name: 'selectors',
            type: 'string',
            default: '',
            placeholder: '{"title": "h1", "price": ".price"}',
          },
          {
            displayName: 'Wait for CSS Selector',
            name: 'waitForSelector',
            type: 'string',
            default: '',
            placeholder: '.product-price',
          },
          {
            displayName: 'Custom Headers (JSON)',
            name: 'customHeaders',
            type: 'string',
            default: '',
            placeholder: '{"Accept-Language": "en-US"}',
          },
          {
            displayName: 'Custom Proxy URL',
            name: 'proxy',
            type: 'string',
            default: '',
            placeholder: 'socks5://user:pass@host:1080',
          },
          {
            displayName: 'Session ID',
            name: 'sessionId',
            type: 'string',
            default: '',
          },
          {
            displayName: 'Reuse Clearance Session',
            name: 'useSession',
            type: 'boolean',
            default: true,
          },
          {
            displayName: 'Timeout (seconds)',
            name: 'timeout',
            type: 'number',
            default: 40,
            typeOptions: { minValue: 5, maxValue: 120 },
          },
        ],
      },

      // ---- Batch ----
      {
        displayName: 'Target URLs (Comma-separated or JSON array)',
        name: 'targetUrls',
        type: 'string',
        default: '',
        required: true,
        placeholder: 'https://example.com/1, https://example.com/2',
        displayOptions: {
          show: {
            resource: ['scrapingApi'],
            operation: ['batchCreate'],
          },
        },
      },
      {
        displayName: 'Webhook URL (Optional)',
        name: 'webhookUrl',
        type: 'string',
        default: '',
        displayOptions: {
          show: {
            resource: ['scrapingApi'],
            operation: ['batchCreate'],
          },
        },
      },
      {
        displayName: 'Batch ID',
        name: 'batchId',
        type: 'string',
        default: '',
        required: true,
        displayOptions: {
          show: {
            resource: ['scrapingApi'],
            operation: ['batchStatus'],
          },
        },
      },

      // ---- Cloud Browser ----
      {
        displayName: 'Target URL',
        name: 'browserTargetUrl',
        type: 'string',
        default: '',
        required: true,
        placeholder: 'https://example.com',
        displayOptions: {
          show: {
            resource: ['cloudBrowser'],
            operation: ['pageScrape'],
          },
        },
      },
      {
        displayName: 'Wait for CSS Selector (Optional)',
        name: 'browserWaitForSelector',
        type: 'string',
        default: '',
        displayOptions: {
          show: {
            resource: ['cloudBrowser'],
            operation: ['pageScrape'],
          },
        },
      },
      {
        displayName: 'CSS Selectors JSON (Optional)',
        name: 'browserSelectors',
        type: 'string',
        default: '',
        placeholder: '{"title": "h1"}',
        displayOptions: {
          show: {
            resource: ['cloudBrowser'],
            operation: ['pageScrape'],
          },
        },
      },
      {
        displayName: 'Extract Clean Text',
        name: 'browserExtractText',
        type: 'boolean',
        default: true,
        displayOptions: {
          show: {
            resource: ['cloudBrowser'],
            operation: ['pageScrape'],
          },
        },
      },
      {
        displayName: 'Timeout (ms)',
        name: 'browserTimeoutMs',
        type: 'number',
        default: 30000,
        typeOptions: { minValue: 1000, maxValue: 60000 },
        displayOptions: {
          show: {
            resource: ['cloudBrowser'],
            operation: ['pageScrape'],
          },
        },
      },
      {
        displayName: 'Session ID',
        name: 'browserSessionId',
        type: 'string',
        default: '',
        placeholder: 'optional-profile-id',
        displayOptions: {
          show: {
            resource: ['cloudBrowser'],
            operation: ['createSession', 'closeSession'],
          },
        },
      },
      {
        displayName: 'Stealth Anti-Detect',
        name: 'browserStealth',
        type: 'boolean',
        default: true,
        displayOptions: {
          show: {
            resource: ['cloudBrowser'],
            operation: ['createSession', 'pageScrape'],
          },
        },
      },
      {
        displayName: 'Persistent Cookies Profile',
        name: 'browserPersistent',
        type: 'boolean',
        default: false,
        displayOptions: {
          show: {
            resource: ['cloudBrowser'],
            operation: ['createSession'],
          },
        },
      },
      {
        displayName: 'Custom Proxy Server (Optional)',
        name: 'browserProxyServer',
        type: 'string',
        default: '',
        placeholder: 'socks5://user:pass@host:1080',
        displayOptions: {
          show: {
            resource: ['cloudBrowser'],
            operation: ['createSession', 'pageScrape'],
          },
        },
      },

      // ---- Web Screenshot API (Scraping API & Cloud Browser) ----
      {
        displayName: 'Target URL',
        name: 'screenshotUrl',
        type: 'string',
        default: '',
        placeholder: 'https://example.com',
        required: true,
        displayOptions: {
          show: {
            operation: ['screenshot', 'pageScreenshot'],
          },
        },
        description: 'Public HTTP/HTTPS URL to capture',
      },
      {
        displayName: 'Image Format',
        name: 'screenshotFormat',
        type: 'options',
        options: [
          { name: 'PNG (Lossless / Transparent)', value: 'png' },
          { name: 'WebP (Smallest Size)', value: 'webp' },
          { name: 'JPEG (Fast Compressed)', value: 'jpeg' },
        ],
        default: 'png',
        displayOptions: {
          show: {
            operation: ['screenshot', 'pageScreenshot'],
          },
        },
      },
      {
        displayName: 'Full Page Screenshot',
        name: 'screenshotFullPage',
        type: 'boolean',
        default: false,
        displayOptions: {
          show: {
            operation: ['screenshot', 'pageScreenshot'],
          },
        },
        description: 'Capture full scrollable document height instead of viewport only',
      },
      {
        displayName: 'Output As Binary File',
        name: 'screenshotOutputBinary',
        type: 'boolean',
        default: true,
        displayOptions: {
          show: {
            operation: ['screenshot', 'pageScreenshot'],
          },
        },
        description: 'Attach captured image in n8n binary data (data) alongside metadata, or return base64 JSON',
      },
      {
        displayName: 'Screenshot Options',
        name: 'screenshotOptions',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        displayOptions: {
          show: {
            operation: ['screenshot', 'pageScreenshot'],
          },
        },
        options: [
          {
            displayName: 'Viewport Width (px)',
            name: 'width',
            type: 'number',
            default: 1280,
            typeOptions: { minValue: 320, maxValue: 3840 },
          },
          {
            displayName: 'Viewport Height (px)',
            name: 'height',
            type: 'number',
            default: 800,
            typeOptions: { minValue: 240, maxValue: 2160 },
          },
          {
            displayName: 'Image Quality (JPEG/WebP)',
            name: 'quality',
            type: 'number',
            default: 85,
            typeOptions: { minValue: 1, maxValue: 100 },
          },
          {
            displayName: 'Device Scale Factor (DPR)',
            name: 'deviceScaleFactor',
            type: 'number',
            default: 1,
            typeOptions: { minValue: 1, maxValue: 3 },
          },
          {
            displayName: 'Dark Mode (prefers-color-scheme: dark)',
            name: 'darkMode',
            type: 'boolean',
            default: false,
          },
          {
            displayName: 'Mobile Viewport',
            name: 'isMobile',
            type: 'boolean',
            default: false,
          },
          {
            displayName: 'Block Ads & Cookie Banners',
            name: 'blockAds',
            type: 'boolean',
            default: true,
          },
          {
            displayName: 'Transparent Background (PNG)',
            name: 'omitBackground',
            type: 'boolean',
            default: false,
          },
          {
            displayName: 'Crop CSS Selector',
            name: 'selector',
            type: 'string',
            default: '',
            placeholder: '#pricing-table',
          },
          {
            displayName: 'Wait For CSS Selector',
            name: 'waitForSelector',
            type: 'string',
            default: '',
            placeholder: '.loaded',
          },
          {
            displayName: 'Hide CSS Selectors (Comma-separated)',
            name: 'hideSelectors',
            type: 'string',
            default: '',
            placeholder: '.cookie-banner, .chat-widget',
          },
          {
            displayName: 'Wait Delay (ms)',
            name: 'delayMs',
            type: 'number',
            default: 400,
            typeOptions: { minValue: 0, maxValue: 15000 },
          },
          {
            displayName: 'Stealth Anti-Detect',
            name: 'stealth',
            type: 'boolean',
            default: true,
          },
          {
            displayName: 'Custom Proxy URL',
            name: 'proxy',
            type: 'string',
            default: '',
            placeholder: 'socks5://user:pass@host:1080',
          },
        ],
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];
    const credentials = await this.getCredentials('parseEverythingApi');
    const apiKey = String(credentials.apiKey || '').trim();

    for (let i = 0; i < items.length; i++) {
      try {
        const resource = this.getNodeParameter('resource', i) as string;
        const operation = this.getNodeParameter('operation', i) as string;
        const headers: Record<string, string> = {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        };

        let response: any;

        if (resource === 'scrapingApi' && operation === 'extract') {
          const targetUrl = this.getNodeParameter('targetUrl', i) as string;
          const method = (this.getNodeParameter('method', i, 'GET') as string) || 'GET';
          const renderJs = this.getNodeParameter('renderJs', i, true) as boolean;
          const extractText = this.getNodeParameter('extractText', i, false) as boolean;
          const countryCode = this.getNodeParameter('countryCode', i, 'US') as string;
          const bodyRaw = this.getNodeParameter('body', i, '') as string;
          const opts = (this.getNodeParameter('scrapingOptions', i, {}) as Record<string, any>) || {};

          const payload: Record<string, any> = {
            target_url: targetUrl,
            method,
            render_js: renderJs,
            extract_text: extractText,
            country_code: countryCode || 'US',
            auto_detect: true,
          };
          const parsedBody = parseOptionalJson(bodyRaw);
          if (parsedBody !== undefined) payload.body = parsedBody;
          const parsedSelectors = parseOptionalJson(opts.selectors || '');
          if (parsedSelectors && typeof parsedSelectors === 'object') payload.selectors = parsedSelectors;
          const parsedHeaders = parseOptionalJson(opts.customHeaders || '');
          if (parsedHeaders && typeof parsedHeaders === 'object') payload.custom_headers = parsedHeaders;
          if (opts.waitForSelector) payload.wait_for_selector = opts.waitForSelector;
          if (opts.proxy) payload.proxy = opts.proxy;
          if (opts.sessionId) payload.session_id = opts.sessionId;
          if (opts.useSession !== undefined) payload.use_session = Boolean(opts.useSession);
          if (opts.timeout) payload.timeout = Number(opts.timeout);

          response = await this.helpers.request({
            method: 'POST',
            url: 'https://parse-everything.com/api/v1/extract',
            headers,
            body: payload,
            json: true,
          });
          returnData.push({ json: response.data || response });
        } else if (resource === 'scrapingApi' && operation === 'batchCreate') {
          const rawUrls = (this.getNodeParameter('targetUrls', i, '') as string).trim();
          let targetUrls: string[] = [];
          if (rawUrls.startsWith('[')) {
            targetUrls = JSON.parse(rawUrls);
          } else {
            targetUrls = rawUrls
              .split(/[\r\n,]+/)
              .map((u) => u.trim())
              .filter(Boolean);
          }
          const renderJs = this.getNodeParameter('renderJs', i, true) as boolean;
          const countryCode = this.getNodeParameter('countryCode', i, 'US') as string;
          const webhookUrl = (this.getNodeParameter('webhookUrl', i, '') as string).trim();
          const payload: Record<string, any> = {
            target_urls: targetUrls,
            render_js: renderJs,
            country_code: countryCode || 'US',
          };
          if (webhookUrl) payload.webhook_url = webhookUrl;

          response = await this.helpers.request({
            method: 'POST',
            url: 'https://parse-everything.com/api/v1/batch',
            headers,
            body: payload,
            json: true,
          });
          returnData.push({ json: response });
        } else if (resource === 'scrapingApi' && operation === 'batchStatus') {
          const batchId = (this.getNodeParameter('batchId', i) as string).trim();
          response = await this.helpers.request({
            method: 'GET',
            url: `https://parse-everything.com/api/v1/batch/${encodeURIComponent(batchId)}`,
            headers,
            json: true,
          });
          returnData.push({ json: response });
        } else if (resource === 'cloudBrowser' && operation === 'pageScrape') {
          const url = this.getNodeParameter('browserTargetUrl', i) as string;
          const waitForSelector = (this.getNodeParameter('browserWaitForSelector', i, '') as string).trim();
          const selectorsRaw = this.getNodeParameter('browserSelectors', i, '') as string;
          const extractText = this.getNodeParameter('browserExtractText', i, true) as boolean;
          const timeout = Number(this.getNodeParameter('browserTimeoutMs', i, 30000));
          const stealth = this.getNodeParameter('browserStealth', i, true) as boolean;
          const proxyServer = (this.getNodeParameter('browserProxyServer', i, '') as string).trim();

          const payload: Record<string, any> = { url, timeout, extractText, stealth };
          if (waitForSelector) payload.waitForSelector = waitForSelector;
          const parsedSel = parseOptionalJson(selectorsRaw);
          if (parsedSel && typeof parsedSel === 'object') payload.selectors = parsedSel;
          if (proxyServer) payload.proxyServer = proxyServer;

          response = await this.helpers.request({
            method: 'POST',
            url: 'https://browser.parse-everything.com/v1/page/scrape',
            headers,
            body: payload,
            json: true,
          });
          returnData.push({ json: response });
        } else if (operation === 'screenshot' || operation === 'pageScreenshot') {
          const targetUrl = (this.getNodeParameter('screenshotUrl', i) as string).trim();
          const format = (this.getNodeParameter('screenshotFormat', i, 'png') as string) || 'png';
          const fullPage = this.getNodeParameter('screenshotFullPage', i, false) as boolean;
          const outputBinary = this.getNodeParameter('screenshotOutputBinary', i, true) as boolean;
          const opts = (this.getNodeParameter('screenshotOptions', i, {}) as Record<string, any>) || {};

          const isBrowser = resource === 'cloudBrowser';
          const payload: Record<string, any> = {
            [isBrowser ? 'url' : 'target_url']: targetUrl,
            format,
            full_page: fullPage,
            response_type: 'json',
          };
          if (opts.width) payload.width = Number(opts.width);
          if (opts.height) payload.height = Number(opts.height);
          if (opts.quality) payload.quality = Number(opts.quality);
          if (opts.deviceScaleFactor) payload.device_scale_factor = Number(opts.deviceScaleFactor);
          if (opts.darkMode !== undefined) payload.dark_mode = Boolean(opts.darkMode);
          if (opts.isMobile !== undefined) payload.is_mobile = Boolean(opts.isMobile);
          if (opts.blockAds !== undefined) payload.block_ads = Boolean(opts.blockAds);
          if (opts.omitBackground !== undefined) payload.omit_background = Boolean(opts.omitBackground);
          if (opts.selector) payload.selector = String(opts.selector).trim();
          if (opts.waitForSelector) payload.wait_for_selector = String(opts.waitForSelector).trim();
          if (opts.hideSelectors) {
            payload.hide_selectors = String(opts.hideSelectors)
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);
          }
          if (opts.delayMs !== undefined) payload.delay_ms = Number(opts.delayMs);
          if (opts.stealth !== undefined) payload.stealth = Boolean(opts.stealth);
          if (opts.proxy) payload[isBrowser ? 'proxyServer' : 'proxy'] = String(opts.proxy).trim();

          const endpoint = isBrowser
            ? 'https://browser.parse-everything.com/v1/page/screenshot'
            : 'https://parse-everything.com/api/v1/screenshot';

          response = await this.helpers.request({
            method: 'POST',
            url: endpoint,
            headers,
            body: payload,
            json: true,
          });

          if (outputBinary && response && typeof response.image_base64 === 'string') {
            const nodeBuffer = (globalThis as any).Buffer.from(response.image_base64, 'base64');
            const imgFormat = String(response.format || format || 'png').toLowerCase();
            const mimeType = String(response.mime_type || `image/${imgFormat}`);
            const binaryData = await this.helpers.prepareBinaryData(nodeBuffer, `screenshot.${imgFormat}`, mimeType);
            const { image_base64, data_uri, ...meta } = response;
            returnData.push({
              json: meta,
              binary: { data: binaryData },
            });
          } else {
            returnData.push({ json: response });
          }
        } else if (resource === 'cloudBrowser' && operation === 'createSession') {
          const sessionId = (this.getNodeParameter('browserSessionId', i, '') as string).trim();
          const stealth = this.getNodeParameter('browserStealth', i, true) as boolean;
          const persistent = this.getNodeParameter('browserPersistent', i, false) as boolean;
          const proxyServer = (this.getNodeParameter('browserProxyServer', i, '') as string).trim();

          const payload: Record<string, any> = { stealth, persistent };
          if (sessionId) payload.sessionId = sessionId;
          if (proxyServer) payload.proxyServer = proxyServer;

          response = await this.helpers.request({
            method: 'POST',
            url: 'https://browser.parse-everything.com/v1/sessions',
            headers,
            body: payload,
            json: true,
          });
          returnData.push({ json: response });
        } else if (resource === 'cloudBrowser' && operation === 'listSessions') {
          response = await this.helpers.request({
            method: 'GET',
            url: 'https://browser.parse-everything.com/v1/sessions',
            headers,
            json: true,
          });
          returnData.push({ json: response });
        } else if (resource === 'cloudBrowser' && operation === 'closeSession') {
          const sessionId = (this.getNodeParameter('browserSessionId', i, '') as string).trim();
          response = await this.helpers.request({
            method: 'DELETE',
            url: `https://browser.parse-everything.com/v1/sessions/${encodeURIComponent(sessionId)}`,
            headers,
            json: true,
          });
          returnData.push({ json: response });
        }
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({ json: { error: (error as Error).message } });
          continue;
        }
        throw new NodeOperationError(this.getNode(), error as Error);
      }
    }

    return [returnData];
  }
}
