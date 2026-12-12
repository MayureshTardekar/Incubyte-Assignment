import { AxiosError, AxiosHeaders } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api, apiErrorCode, apiErrorMessage, setUnauthorizedHandler, tokenStore } from './api';

describe('api client', () => {
  beforeEach(() => {
    tokenStore.clear();
    setUnauthorizedHandler(null);
  });

  it('clears token and triggers unauthorized handler on protected 401 responses', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    tokenStore.set('expired-jwt');

    const adapter = vi.fn().mockRejectedValue(
      new AxiosError(
        'Unauthorized',
        'ERR_BAD_REQUEST',
        { headers: new AxiosHeaders(), url: '/events' },
        {},
        {
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config: { headers: new AxiosHeaders(), url: '/events' },
          data: { code: 'UNAUTHORIZED', message: 'Your session has expired.' },
        },
      ),
    );

    await expect(api.get('/events', { adapter })).rejects.toThrow();

    expect(tokenStore.get()).toBeNull();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('does not trigger session logout on login 401 responses', async () => {
    const onUnauthorized = vi.fn();
    setUnauthorizedHandler(onUnauthorized);
    tokenStore.set('existing-token');

    const adapter = vi.fn().mockRejectedValue(
      new AxiosError(
        'Unauthorized',
        'ERR_BAD_REQUEST',
        { headers: new AxiosHeaders(), url: '/auth/login' },
        {},
        {
          status: 401,
          statusText: 'Unauthorized',
          headers: {},
          config: { headers: new AxiosHeaders(), url: '/auth/login' },
          data: { code: 'UNAUTHORIZED', message: 'Invalid email or password.' },
        },
      ),
    );

    await expect(api.post('/auth/login', {}, { adapter })).rejects.toThrow();

    expect(tokenStore.get()).toBe('existing-token');
    expect(onUnauthorized).not.toHaveBeenCalled();
  });

  it('extracts field-level validation messages and error codes cleanly', () => {
    const axiosError = new AxiosError(
      'Bad Request',
      'ERR_BAD_REQUEST',
      undefined,
      {},
      {
        status: 409,
        statusText: 'Conflict',
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: {
          code: 'INSUFFICIENT_SEATS',
          message: 'Only 2 seats are available.',
          details: [{ field: 'tickets', message: 'Must be 2 or fewer.' }],
        },
      },
    );

    expect(apiErrorMessage(axiosError)).toBe('Must be 2 or fewer.');
    expect(apiErrorCode(axiosError)).toBe('INSUFFICIENT_SEATS');
  });
});
