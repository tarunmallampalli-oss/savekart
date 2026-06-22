import { Injectable, Logger } from '@nestjs/common';

import {
  buildQuickCommerceSearchDebugSummary,
  buildQuickCommerceSearchRequestSummary,
  extractProductCounts,
  getTopLevelKeys,
} from './quickcommerce-debug.utils';
import type { QuickCommerceSearchDebugSummary } from './quickcommerce-debug.utils';
import { getQuickCommerceFixture } from './quickcommerce.fixtures';
import {
  getMissingPlatforms,
  isGroupSearchResponseComplete,
  normalizeGroupSearchResponse,
} from './quickcommerce-response.utils';
import type {
  QuickCommerceClientConfig,
  QuickCommerceGroupSearchResponse,
  QuickCommerceSearchParams,
} from './quickcommerce.types';

export const DEFAULT_QUICKCOMMERCE_BASE_URL = 'https://api.quickcommerceapi.com';
export const DEFAULT_QUICKCOMMERCE_TIMEOUT_MS = 10_000;
const MAX_GROUPSEARCH_ATTEMPTS = 3;
const GROUPSEARCH_RETRY_DELAY_MS = 600;

interface QuickCommerceSearchExecution {
  body: QuickCommerceGroupSearchResponse;
  httpStatus: number;
  request: ReturnType<typeof buildQuickCommerceSearchRequestSummary>;
}

@Injectable()
export class QuickCommerceClient {
  private readonly logger = new Logger(QuickCommerceClient.name);

  constructor(private readonly config: QuickCommerceClientConfig) {}

  async searchProducts(params: QuickCommerceSearchParams): Promise<QuickCommerceGroupSearchResponse> {
    if (!this.config.useRealApi) {
      return getQuickCommerceFixture(params.query, params.lat, params.lon);
    }

    const execution = await this.executeGroupSearchWithRetry(params);
    this.logSearchDebug(execution);

    if (execution.httpStatus < 200 || execution.httpStatus >= 300) {
      throw new Error(`QuickCommerce API request failed with status ${execution.httpStatus}`);
    }

    return execution.body;
  }

  async searchProductsDebugSummary(
    params: QuickCommerceSearchParams,
  ): Promise<QuickCommerceSearchDebugSummary> {
    if (!this.config.useRealApi) {
      const body = getQuickCommerceFixture(params.query, params.lat, params.lon);
      const request = buildQuickCommerceSearchRequestSummary(this.config.baseUrl, params);

      return buildQuickCommerceSearchDebugSummary({
        request,
        status: 200,
        body,
      });
    }

    const execution = await this.executeGroupSearchWithRetry(params);
    this.logSearchDebug(execution);

    return buildQuickCommerceSearchDebugSummary({
      request: execution.request,
      status: execution.httpStatus,
      body: execution.body,
    });
  }

  private async executeGroupSearchWithRetry(
    params: QuickCommerceSearchParams,
  ): Promise<QuickCommerceSearchExecution> {
    let lastExecution: QuickCommerceSearchExecution | null = null;

    for (let attempt = 1; attempt <= MAX_GROUPSEARCH_ATTEMPTS; attempt += 1) {
      const execution = await this.executeGroupSearch(params);
      lastExecution = execution;

      if (
        execution.httpStatus >= 200 &&
        execution.httpStatus < 300 &&
        isGroupSearchResponseComplete(execution.body)
      ) {
        return execution;
      }

      const missingPlatforms = getMissingPlatforms(execution.body);

      if (this.config.debug || attempt < MAX_GROUPSEARCH_ATTEMPTS) {
        this.logger.warn(
          `QuickCommerce groupsearch attempt ${attempt}/${MAX_GROUPSEARCH_ATTEMPTS} incomplete for query=${params.query} status=${execution.httpStatus} missing=${missingPlatforms.join(',') || 'none'}`,
        );
      }

      if (attempt < MAX_GROUPSEARCH_ATTEMPTS) {
        await sleep(GROUPSEARCH_RETRY_DELAY_MS);
      }
    }

    return lastExecution!;
  }

  private async executeGroupSearch(params: QuickCommerceSearchParams): Promise<QuickCommerceSearchExecution> {
    const request = buildQuickCommerceSearchRequestSummary(this.config.baseUrl, params);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeoutMs);

    try {
      const response = await fetch(request.url, {
        headers: {
          'X-API-Key': this.config.apiKey,
        },
        signal: controller.signal,
      });

      const rawBody = await this.readResponseBody(response);
      const body = normalizeGroupSearchResponse(rawBody);

      return {
        body,
        httpStatus: response.status,
        request,
      };
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') {
        throw new Error(`QuickCommerce API request timed out after ${this.config.timeoutMs}ms`);
      }

      throw error;
    } finally {
      clearTimeout(timeoutId);
    }
  }

  private async readResponseBody(response: Response): Promise<unknown> {
    const text = await response.text();

    if (!text) {
      return null;
    }

    try {
      return JSON.parse(text) as unknown;
    } catch {
      return { rawText: text.slice(0, 500) };
    }
  }

  private logSearchDebug(execution: QuickCommerceSearchExecution): void {
    if (!this.config.debug) {
      return;
    }

    const productCounts = extractProductCounts(execution.body);

    this.logger.log(`QuickCommerce query=${execution.request.query}`);
    this.logger.log(`QuickCommerce pincode=${execution.request.pincode}`);
    this.logger.log(
      `QuickCommerce coordinates lat=${execution.request.lat} lon=${execution.request.lon}`,
    );
    this.logger.log(`QuickCommerce platforms=${execution.request.platforms}`);
    this.logger.log(`QuickCommerce request URL=${execution.request.url}`);
    this.logger.log(`QuickCommerce HTTP status=${execution.httpStatus}`);
    this.logger.log(`QuickCommerce top-level keys=${getTopLevelKeys(execution.body).join(', ')}`);
    this.logger.log(`QuickCommerce product counts=${JSON.stringify(productCounts)}`);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

export function shouldUseQuickCommerceDebug(value = process.env.QUICKCOMMERCE_DEBUG): boolean {
  return value === 'true';
}

export function resolveQuickCommerceTimeoutMs(
  value = process.env.QUICKCOMMERCE_TIMEOUT_MS,
): number {
  const parsed = Number.parseInt(value ?? String(DEFAULT_QUICKCOMMERCE_TIMEOUT_MS), 10);

  if (!Number.isFinite(parsed) || parsed <= 0) {
    return DEFAULT_QUICKCOMMERCE_TIMEOUT_MS;
  }

  return parsed;
}

export function createQuickCommerceClientConfig(
  env: NodeJS.ProcessEnv = process.env,
): QuickCommerceClientConfig {
  return {
    baseUrl: env.QUICKCOMMERCE_BASE_URL ?? DEFAULT_QUICKCOMMERCE_BASE_URL,
    apiKey: env.QUICKCOMMERCE_API_KEY ?? '',
    useRealApi: env.QUICKCOMMERCE_USE_REAL_API === 'true',
    debug: shouldUseQuickCommerceDebug(env.QUICKCOMMERCE_DEBUG),
    timeoutMs: resolveQuickCommerceTimeoutMs(env.QUICKCOMMERCE_TIMEOUT_MS),
  };
}
