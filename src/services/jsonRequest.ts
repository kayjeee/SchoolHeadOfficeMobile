import {ApiRequest} from './academicApi';

export class ApiResponseError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = 'ApiResponseError';
  }
}

/** Create a JSON transport using the application's configured request function. */
export function createJsonRequest(baseUrl: string, fetcher: typeof fetch): ApiRequest {
  const base = baseUrl.replace(/\/+$/, '');
  return async (path, options = {}) => {
    const response = await fetcher(`${base}${path}`, {
      method: options.method || 'GET',
      headers: {'Content-Type': 'application/json', Accept: 'application/json'},
      ...(options.body === undefined ? {} : {body: JSON.stringify(options.body)}),
    });
    const text = await response.text();
    let data: unknown;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      throw new ApiResponseError(response.status, 'Invalid JSON response');
    }
    if (!response.ok) {
      const details = data && typeof data === 'object' ? data as Record<string, unknown> : {};
      const errors = Array.isArray(details.errors) ? details.errors.join(', ') : undefined;
      throw new ApiResponseError(response.status, String(details.message || details.error || errors || 'Request failed'));
    }
    return data;
  };
}
