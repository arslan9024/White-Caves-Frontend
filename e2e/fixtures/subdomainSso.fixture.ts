import type { Page } from '@playwright/test';

export const FRONTEND_URL = 'http://localhost:5173';
export const SERVER_URL = 'http://localhost:5000';
export const PROTECTED_PORTALS = ['tenant', 'landlord', 'buyer', 'seller'] as const;

export function attachErrorListeners(page: Page, errors: string[]): void {
  page.on('pageerror', err => {
    errors.push(`pageerror: ${err.message}`);
  });
  page.on('console', msg => {
    if (msg.type() === 'error') {
      const text = msg.text();
      if (
        !text.includes('401') &&
        !text.includes('Unauthorized') &&
        !text.includes("unsupported MIME type ('text/html')")
      ) {
        errors.push(`console.error: ${text}`);
      }
    }
  });
}

export async function getCsrfCookieToken(page: Page): Promise<string> {
  return page.evaluate(async serverUrl => {
    await fetch(`${serverUrl}/api/auth/csrf`, { credentials: 'include' });
    const match = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : '';
  }, SERVER_URL);
}

export async function registerAndLoginViaApi(
  page: Page,
  options: { email: string; password: string; name: string; role: string; roles: string[] }
): Promise<{ status: number; ok: boolean }> {
  return page.evaluate(
    async ({ serverUrl, opts }) => {
      await fetch(`${serverUrl}/api/auth/csrf`, { credentials: 'include' });
      const csrfMatch = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/);
      const csrfToken = csrfMatch ? decodeURIComponent(csrfMatch[1]) : '';
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(csrfToken ? { 'x-csrf-token': csrfToken } : {}),
      };

      await fetch(`${serverUrl}/api/auth/register`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(opts),
      });

      const res = await fetch(`${serverUrl}/api/auth/login`, {
        method: 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify({ email: opts.email, password: opts.password }),
      });

      return { status: res.status, ok: res.ok };
    },
    { serverUrl: SERVER_URL, opts: options }
  );
}

export async function logoutViaApi(page: Page): Promise<number> {
  return page.evaluate(async serverUrl => {
    const csrfMatch = document.cookie.match(/(?:^|;\s*)csrf_token=([^;]+)/);
    const csrfToken = csrfMatch ? decodeURIComponent(csrfMatch[1]) : '';
    const res = await fetch(`${serverUrl}/api/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(csrfToken ? { 'x-csrf-token': csrfToken } : {}),
      },
      credentials: 'include',
    });
    return res.status;
  }, SERVER_URL);
}
