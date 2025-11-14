/**
 * Gappy API Client
 * EN: HTTP client wrapper for making authenticated requests to the Gappy API
 * JP: Gappy APIへの認証済みリクエストを行うHTTPクライアントラッパー
 */

import { config } from './config.js';

/**
 * Request options for API calls
 * EN: Configuration options for HTTP requests
 * JP: HTTPリクエストの設定オプション
 */
export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  query?: Record<string, string | number | boolean>;
  body?: unknown;
  headers?: Record<string, string>;
}

/**
 * API Error Response
 * EN: Structure of error responses from the API
 * JP: APIからのエラーレスポンスの構造
 */
export interface ApiError {
  error?: {
    message: string;
    code?: string;
  };
  message?: string;
}

/**
 * Custom error class for API errors
 * EN: Thrown when API requests fail with non-2xx status codes
 * JP: 2xx以外のステータスコードでAPIリクエストが失敗したときにスローされます
 */
export class GappyApiError extends Error {
  constructor(
    public statusCode: number,
    public responseBody: ApiError,
    message: string
  ) {
    super(message);
    this.name = 'GappyApiError';
  }
}

/**
 * Build URL with query parameters
 * EN: Constructs a full URL with query string from base path and params
 * JP: ベースパスとパラメータからクエリ文字列を含む完全なURLを構築します
 */
function buildUrl(path: string, query?: Record<string, string | number | boolean>): string {
  const url = new URL(path, config.baseUrl);

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      url.searchParams.append(key, String(value));
    });
  }

  return url.toString();
}

/**
 * Make an authenticated request to the Gappy API
 * EN: Generic function for making HTTP requests with automatic authentication
 * JP: 自動認証を伴うHTTPリクエストを行う汎用関数
 *
 * @param path - API endpoint path (e.g., "/v1/activities/search")
 * @param options - Request options (method, query params, body, headers)
 * @returns Promise resolving to the typed response data
 *
 * @example
 * ```typescript
 * // List activities
 * const activities = await gappyRequest<ActivitySearchResponse>(
 *   '/v1/activities/search',
 *   { query: { lat: 35.6591, lng: 139.7004, limit: 5 } }
 * );
 *
 * // Create booking
 * const booking = await gappyRequest<Booking>(
 *   '/v1/bookings',
 *   {
 *     method: 'POST',
 *     body: { activity_id: 'act_123', pax_adults: 2 }
 *   }
 * );
 * ```
 */
export async function gappyRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = 'GET', query, body, headers = {} } = options;

  // Build full URL with query parameters
  const url = buildUrl(path, query);

  // Prepare request headers
  // EN: Add authentication and content type headers
  // JP: 認証とコンテンツタイプのヘッダーを追加します
  const requestHeaders: Record<string, string> = {
    'Authorization': `Bearer ${config.apiKey}`,
    'Content-Type': 'application/json',
    'User-Agent': 'gappy-api-examples-node/0.1.0',
    ...headers,
  };

  // Prepare request body
  const requestBody = body ? JSON.stringify(body) : undefined;

  try {
    // Make the HTTP request
    // EN: Using native fetch API (available in Node.js 18+)
    // JP: ネイティブfetch APIを使用（Node.js 18以降で利用可能）
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: requestBody,
    });

    // Parse response body
    let responseData: unknown;
    const contentType = response.headers.get('content-type');

    if (contentType && contentType.includes('application/json')) {
      responseData = await response.json();
    } else {
      const text = await response.text();
      responseData = text;
    }

    // Handle non-2xx responses
    // EN: Throw error for failed requests
    // JP: 失敗したリクエストに対してエラーをスローします
    if (!response.ok) {
      const errorMessage =
        typeof responseData === 'object' && responseData !== null
          ? (responseData as ApiError).error?.message ||
            (responseData as ApiError).message ||
            'Unknown error'
          : String(responseData);

      throw new GappyApiError(
        response.status,
        responseData as ApiError,
        `API request failed [${response.status}]: ${errorMessage}`
      );
    }

    return responseData as T;
  } catch (error) {
    // Re-throw GappyApiError as-is
    if (error instanceof GappyApiError) {
      throw error;
    }

    // Wrap network errors
    // EN: Handle network failures and timeouts
    // JP: ネットワーク障害とタイムアウトを処理します
    if (error instanceof Error) {
      throw new Error(`Network error: ${error.message}`);
    }

    throw new Error('Unknown error occurred during API request');
  }
}
