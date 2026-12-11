import axios, { type AxiosError, type AxiosInstance } from 'axios';

export interface ApiError {
  details?: unknown;
  message: string;
  status: number;
}

interface ErrorBody {
  details?: unknown;
  msg?: string;
}

export function createApiClient(baseURL: string): AxiosInstance {
  const client = axios.create({ baseURL, headers: { 'Content-Type': 'application/json' } });

  client.interceptors.request.use((config) => {
    config.headers.set('X-Request-Id', crypto.randomUUID());
    return config;
  });

  client.interceptors.response.use((response) => {
    const body = response.data;
    if (body && typeof body === 'object' && 'data' in body) {
      response.data = body.data;
    }
    return response;
  },(error: AxiosError<ErrorBody>) => {
    const apiError: ApiError = {
      details: error.response?.data?.details,
      message: error.response?.data?.msg ?? error.message,
      status: error.response?.status ?? 0,
    };
    return Promise.reject(apiError);
  });

  return client;
}

export const apiClient = createApiClient(import.meta.env.VITE_API_URL ?? 'http://localhost:3000');
