import { APIRequestContext } from '@playwright/test';
import { ApiResponse } from '../../core/api-response';
import { ApiRequestError } from '../../core/errors';
import { logger } from '../../utils/logger';
import { maskSensitive } from '../../utils/sanitizer';

export interface RequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string | number | boolean | undefined>;
  data?: unknown;
}

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

/**
 * Thin, generic wrapper around Playwright's APIRequestContext. This is the
 * only place in the framework that talks to Playwright's request API, so
 * every service reuses the same request/response handling, logging and
 * error semantics instead of re-implementing them.
 *
 * Non-2xx HTTP responses are returned, not thrown, so tests can assert on
 * expected negative behavior. Only infrastructure-level failures (network
 * errors, timeouts) are raised as `ApiRequestError`.
 */
export class ApiClient {
  constructor(private readonly context: APIRequestContext) {}

  async get<T>(url: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    return this.send<T>('GET', url, options);
  }

  async post<T>(url: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    return this.send<T>('POST', url, options);
  }

  async put<T>(url: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    return this.send<T>('PUT', url, options);
  }

  async patch<T>(url: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    return this.send<T>('PATCH', url, options);
  }

  async delete<T>(url: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    return this.send<T>('DELETE', url, options);
  }

  private async send<T>(method: HttpMethod, url: string, options: RequestOptions): Promise<ApiResponse<T>> {
    const { headers, params, data } = options;
    const cleanParams = params ? this.stringifyParams(params) : undefined;

    this.logRequest(method, url, headers, cleanParams, data);

    const startedAt = Date.now();
    let rawResponse;
    try {
      rawResponse = await this.context.fetch(url, {
        method,
        headers,
        params: cleanParams,
        data: data !== undefined ? JSON.stringify(data) : undefined,
      });
    } catch (cause) {
      throw new ApiRequestError(
        `Network-level failure calling ${method} ${url}: ${(cause as Error).message}`,
        method,
        url,
        cause,
      );
    }

    const duration = Date.now() - startedAt;
    const body = await this.parseBody<T>(rawResponse);
    const response: ApiResponse<T> = {
      status: rawResponse.status(),
      ok: rawResponse.ok(),
      headers: rawResponse.headers(),
      body,
      duration,
    };

    this.logResponse(method, url, response);
    return response;
  }

  private stringifyParams(
    params: Record<string, string | number | boolean | undefined>,
  ): Record<string, string> {
    const result: Record<string, string> = {};
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined) {
        result[key] = String(value);
      }
    }
    return result;
  }

  private async parseBody<T>(response: Awaited<ReturnType<APIRequestContext['fetch']>>): Promise<T> {
    const text = await response.text();
    if (text.trim() === '') {
      return undefined as unknown as T;
    }
    try {
      return JSON.parse(text) as T;
    } catch {
      return text as unknown as T;
    }
  }

  private logRequest(
    method: HttpMethod,
    url: string,
    headers: Record<string, string> | undefined,
    params: Record<string, string> | undefined,
    data: unknown,
  ): void {
    logger.debug(
      `--> ${method} ${url} ${JSON.stringify({
        headers: maskSensitive(headers ?? {}),
        params: params ?? {},
        body: maskSensitive(data ?? {}),
      })}`,
    );
  }

  private logResponse(method: HttpMethod, url: string, response: ApiResponse<unknown>): void {
    logger.info(`<-- ${method} ${url} ${response.status} (${response.duration}ms)`);
    logger.debug(`    body: ${JSON.stringify(maskSensitive(response.body ?? {}))}`);
  }
}
