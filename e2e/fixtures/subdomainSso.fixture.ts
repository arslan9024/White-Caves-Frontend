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
  await page.request.get(`${SERVER_URL}/api/auth/csrf`);
  const cookies = await page.context().cookies(SERVER_URL);
  const csrfToken = cookies.find(c => c.name === 'csrf_token')?.value ?? '';
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(csrfToken ? { 'x-csrf-token': csrfToken } : {}),
  };

  const regRes = await page.request.post(`${SERVER_URL}/api/auth/register`, {
    headers,
    data: options,
  });

  const cookiesAfterReg = await page.context().cookies(SERVER_URL);
  const csrfAfterReg = cookiesAfterReg.find(c => c.name === 'csrf_token')?.value ?? csrfToken;
  const loginRes = await page.request.post(`${SERVER_URL}/api/auth/login`, {
    headers: {
      'Content-Type': 'application/json',
      ...(csrfAfterReg ? { 'x-csrf-token': csrfAfterReg } : {}),
    },
    data: { email: options.email, password: options.password },
  });

  return {
    status: loginRes.ok() ? loginRes.status() : regRes.status(),
    ok: loginRes.ok() || regRes.ok(),
  };
}

export async function logoutViaApi(page: Page): Promise<number> {
  const cookies = await page.context().cookies(SERVER_URL);
  const csrfToken = cookies.find(c => c.name === 'csrf_token')?.value ?? '';
  const res = await page.request.post(`${SERVER_URL}/api/auth/logout`, {
    headers: {
      'Content-Type': 'application/json',
      ...(csrfToken ? { 'x-csrf-token': csrfToken } : {}),
    },
  });
  return res.status();
}
