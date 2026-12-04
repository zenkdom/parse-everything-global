export interface ScrapeOptions {
  target_url?: string;
  url?: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'HEAD' | string;
  body?: unknown;
  post_data?: unknown;
  render_js?: boolean;
  auto_detect?: boolean;
  /** @deprecated Handled automatically when auto_detect is true */
  bypass_cloudflare?: boolean;
  bypass_akamai?: boolean;
  country_code?: string;
  proxy?: string;
  extract_text?: boolean;
  selectors?: Record<string, string> | string;
  wait_for_selector?: string;
  custom_headers?: Record<string, string>;
  headers?: Record<string, string>;
  cookies?: Record<string, string>;
  timeout?: number;
  session_id?: string;
  use_session?: boolean;
  fresh_session?: boolean;
  webhook_url?: string;
}

export interface ScrapeResponseData {
  http_status: number;
  page_title?: string;
  content_length: number;
  execution_time_seconds: number;
  protection_bypassed: string;
  metadata?: Record<string, string>;
  selectors_data?: Record<string, string[]>;
  cleaned_text?: string;
  /** @deprecated Use cleaned_text */
  clean_text?: string;
  html_sample?: string;
  full_html?: string;
}

export interface QuotaInfo {
  requests_used: number;
  requests_limit: number;
  remaining: number;
}

export interface ScrapeResponse {
  status: string;
  is_live?: boolean;
  http_status?: number;
  target_url?: string;
  engine_used: string;
  credits_charged: number;
  quota?: QuotaInfo;
  session?: {
    session_id?: string;
    created?: boolean;
    reused?: boolean;
  };
  data: ScrapeResponseData;
}

export interface BatchResponse {
  status: string;
  batch_id: string;
  total_urls: number;
  poll_url?: string;
  message: string;
}

export interface BatchStatusResponse {
  status: string;
  batch_id: string;
  job_status: 'pending' | 'in_progress' | 'completed' | 'failed';
  total_urls: number;
  completed_urls: number;
  progress_percent: number;
  items: Array<{
    target_url: string;
    status: string;
    http_status: number;
    execution_time?: number;
    result_json?: string;
  }>;
}

export interface CreateBrowserSessionOptions {
  sessionId?: string;
  proxyServer?: string;
  proxyBypassList?: string;
  persistent?: boolean;
  stealth?: boolean;
  headless?: boolean;
  windowSize?: { width: number; height: number };
  userAgent?: string;
  extraArgs?: string[];
}

export interface BrowserSessionResponse {
  sessionId: string;
  status: string;
  cdpUrl: string;
  devtoolsBrowserUrl: string;
  stats: Record<string, unknown>;
}

export interface BrowserScrapeOptions {
  url: string;
  timeout?: number;
  extractText?: boolean;
  waitForSelector?: string;
  selectors?: Record<string, string>;
  proxyServer?: string;
  stealth?: boolean;
}

export interface BrowserScrapeResponse {
  status: string;
  url: string;
  final_url: string;
  http_status: number;
  page_title: string;
  execution_time_seconds: number;
  credits_charged: number;
  quota?: QuotaInfo | null;
  metadata?: Record<string, string>;
  cleaned_text?: string;
  selectors_data?: Record<string, string[]>;
  html: string;
}

export type ScreenshotFormat = 'png' | 'jpeg' | 'webp';

export interface ScreenshotOptions {
  target_url?: string;
  url?: string;
  format?: ScreenshotFormat;
  quality?: number;
  full_page?: boolean;
  fullPage?: boolean;
  width?: number;
  height?: number;
  device_scale_factor?: number;
  deviceScaleFactor?: number;
  is_mobile?: boolean;
  isMobile?: boolean;
  dark_mode?: boolean;
  darkMode?: boolean;
  block_ads?: boolean;
  blockAds?: boolean;
  omit_background?: boolean;
  omitBackground?: boolean;
  selector?: string;
  wait_for_selector?: string;
  waitForSelector?: string;
  hide_selectors?: string[];
  hideSelectors?: string[];
  delay_ms?: number;
  delayMs?: number;
  timeout?: number;
  proxy?: string;
  stealth?: boolean;
  user_agent?: string;
  userAgent?: string;
  response_type?: 'json' | 'binary';
  responseType?: 'json' | 'binary';
}

export interface BrowserScreenshotOptions extends Omit<ScreenshotOptions, 'target_url'> {
  url: string;
  proxyServer?: string;
}

export interface ScreenshotResponse {
  status: string;
  url: string;
  final_url: string;
  http_status: number;
  page_title: string;
  format: ScreenshotFormat;
  mime_type: string;
  width: number;
  height: number;
  full_page: boolean;
  size_bytes: number;
  execution_time_seconds: number;
  credits_charged: number;
  quota?: QuotaInfo | null;
  image_base64: string;
  data_uri: string;
}

export class ParseEverythingError extends Error {
  statusCode: number | null;
  responseBody: string | null;
}

export class ParseEverything {
  apiKey: string;
  baseUrl: string;
  browserUrl: string;

  constructor(apiKey: string, options?: { baseUrl?: string; browserUrl?: string });
  scrape(params: ScrapeOptions): Promise<ScrapeResponse>;
  get(targetUrl: string, options?: Partial<ScrapeOptions>): Promise<ScrapeResponse>;
  post(targetUrl: string, body?: unknown, options?: Partial<ScrapeOptions>): Promise<ScrapeResponse>;
  put(targetUrl: string, body?: unknown, options?: Partial<ScrapeOptions>): Promise<ScrapeResponse>;
  delete(targetUrl: string, options?: Partial<ScrapeOptions>): Promise<ScrapeResponse>;
  batch(
    targetUrls: string[],
    options?: { render_js?: boolean; country_code?: string; webhook_url?: string }
  ): Promise<BatchResponse>;
  getBatch(batchId: string): Promise<BatchStatusResponse>;
  getBatchStatus(batchId: string): Promise<BatchStatusResponse>;

  getCdpUrl(options?: {
    sessionId?: string;
    stealth?: boolean;
    persistent?: boolean;
    proxy?: string;
  }): string;
  createBrowserSession(options?: CreateBrowserSessionOptions): Promise<BrowserSessionResponse>;
  listBrowserSessions(): Promise<{ total: number; sessions: Array<Record<string, unknown>> }>;
  getBrowserSession(sessionId: string): Promise<Record<string, unknown>>;
  closeBrowserSession(sessionId: string): Promise<{ status: string; sessionId: string }>;
  scrapePage(options: BrowserScrapeOptions): Promise<BrowserScrapeResponse>;
  screenshot(options: ScreenshotOptions & { response_type: 'binary' }): Promise<Buffer>;
  screenshot(options: ScreenshotOptions & { responseType: 'binary' }): Promise<Buffer>;
  screenshot(options: ScreenshotOptions): Promise<ScreenshotResponse>;
  screenshotPage(options: BrowserScreenshotOptions & { response_type: 'binary' }): Promise<Buffer>;
  screenshotPage(options: BrowserScreenshotOptions & { responseType: 'binary' }): Promise<Buffer>;
  screenshotPage(options: BrowserScreenshotOptions): Promise<ScreenshotResponse>;

  getAccountSettings(): Promise<Record<string, unknown>>;
  updateAccountSettings(settings: Record<string, unknown>): Promise<Record<string, unknown>>;
  getLogs(limit?: number, offset?: number): Promise<{ success: boolean; count: number; logs: Array<Record<string, unknown>> }>;

  static verifyWebhookSignature(rawBody: Buffer | string, signatureHeader: string, webhookSecret: string): boolean;
}
