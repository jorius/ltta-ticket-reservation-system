// packages
import {
  AxiosError,
  AxiosHeaders,
  type InternalAxiosRequestConfig,
} from 'axios';
import { describe, expect, it } from 'vitest';

// http
import { createApiClient } from './client';

const clientReturning = (adapter: (config: InternalAxiosRequestConfig) => Promise<unknown>) => {
  const client = createApiClient('http://api.test');
  client.defaults.adapter = adapter as never;
  return client;
};

describe('apiClient', () => {
  it('should unwrap the { data } envelope', async () => {
    const client = clientReturning(async (config) => ({
      config,
      data: { data: ['event'], error: false },
      headers: {},
      status: 200,
      statusText: 'OK',
    }));

    expect((await client.get('/events')).data).toEqual(['event']);
  });

  it('should send an X-Request-Id header', async () => {
    let requestId: unknown;
    const client = clientReturning(async (config) => {
      requestId = config.headers.get('X-Request-Id');
      return {
        config,
        data: {},
        headers: {},
        status: 200,
        statusText: 'OK',
      };
    });

    await client.get('/events');

    expect(requestId).toEqual(expect.any(String));
  });

  it('should turn errors into { status, message, details }', async () => {
    const client = clientReturning(async (config) => {
      throw new AxiosError(
        'Request failed',
        'ERR_BAD_REQUEST',
        config,
        null,
        {
          config,
          data: { details: { quantity: ['Too many'] }, msg: 'Not enough tickets available' },
          headers: new AxiosHeaders(),
          status: 409,
          statusText: 'Conflict',
        },
      );
    });

    await expect(client.post('/reservations')).rejects.toEqual({
      details: { quantity: ['Too many'] },
      message: 'Not enough tickets available',
      status: 409,
    });
  });

  it('should use status 0 when the API never answers', async () => {
    const client = clientReturning(async (config) => {
      throw new AxiosError(
        'Network Error',
        'ERR_NETWORK',
        config,
      );
    });

    await expect(client.get('/events')).rejects.toEqual({
      details: undefined,
      message: 'Network Error',
      status: 0,
    });
  });
});
