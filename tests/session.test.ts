import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Login from '~/pages/login.vue';

const USER = { id: 1, email: 'staff@example.test', name: 'Staff', is_superuser: false };
const failure = (status: number, data: object = {}) => Object.assign(new Error(), { status, data });

const api = vi.hoisted(() => vi.fn());
vi.mock('~/utils/http', () => ({ http: api }));
const navigate = vi.hoisted(() => vi.fn());
mockNuxtImport('navigateTo', () => navigate);

let token = 0;

/** A working API, with per-path overrides. */
function serve(overrides: Record<string, (options: any) => unknown> = {}) {
  api.mockImplementation(async (path: string, options: any) => {
    if (overrides[path]) return overrides[path](options);
    if (path === 'auth/refresh/') return { access: `token-${++token}` };
    if (path === 'auth/me/') return USER;
    return { ok: true };
  });
}
const calls = (path: string) => api.mock.calls.filter(([called]) => called === path).length;

beforeEach(() => {
  token = 0;
  api.mockReset();
  navigate.mockReset();
  useAuthStore().clear();
});

describe('session', () => {
  it('shares one refresh between callers', async () => {
    serve();
    const auth = useAuthStore();
    expect(await Promise.all([auth.refresh(), auth.refresh()])).toEqual([true, true]);
    expect(calls('auth/refresh/')).toBe(1);
    expect(auth.user?.email).toBe(USER.email);
  });

  it('ends when the server refuses the refresh', async () => {
    serve();
    const auth = useAuthStore();
    await auth.refresh();
    serve({ 'auth/refresh/': () => { throw failure(401); } });
    expect(await auth.refresh()).toBe(false);
    expect(auth.isSignedIn).toBe(false);
  });

  it.each([0, 500])('survives a failure with status %i', async (status) => {
    serve();
    const auth = useAuthStore();
    await auth.refresh();
    serve({ 'auth/refresh/': () => { throw failure(status); } });
    await expect(auth.refresh()).rejects.toMatchObject({ status });
    expect(auth.isSignedIn).toBe(true);
  });

  it('stays signed in when sign-out cannot reach the server', async () => {
    serve();
    const auth = useAuthStore();
    await auth.refresh();
    serve({ 'auth/logout/': () => { throw failure(0); } });
    await expect(auth.signOut()).rejects.toMatchObject({ status: 0 });
    expect(auth.isSignedIn).toBe(true);
    serve();
    await auth.signOut();
    expect(auth.isSignedIn).toBe(false);
    expect(auth.access).toBeNull();
  });
});

describe('api client', () => {
  it('renews an expired token once and repeats each request', async () => {
    serve();
    const auth = useAuthStore();
    await auth.refresh();
    serve({
      'things/': (options) => {
        if (options.headers.Authorization === 'Bearer token-1') throw failure(401);
        return options.headers.Authorization;
      },
    });
    const { request } = useApiClient();
    const results = await Promise.all([request('things/'), request('things/')]);
    expect(results).toEqual(['Bearer token-2', 'Bearer token-2']);
    expect(calls('auth/refresh/')).toBe(2);
  });

  it('goes to sign-in, keeping the page, when the session has ended', async () => {
    serve();
    await useAuthStore().refresh();
    serve({
      'things/': () => { throw failure(401); },
      'auth/refresh/': () => { throw failure(401); },
    });
    await expect(useApiClient().request('things/')).rejects.toMatchObject({ status: 401 });
    expect(navigate).toHaveBeenCalledWith({
      path: '/login', query: { redirect: useRouter().currentRoute.value.fullPath },
    });
  });

  it('gives up on session calls that hang', async () => {
    serve();
    await useAuthStore().refresh();
    for (const [, options] of api.mock.calls) {
      expect(options).toMatchObject({ timeout: 15_000, retry: 0 });
    }
  });

  it('passes other errors on with their field messages', async () => {
    serve({ 'things/': () => { throw failure(400, { message: 'No.', errors: { name: ['Required.'] } }); } });
    await expect(useApiClient().request('things/')).rejects.toMatchObject({
      status: 400, message: 'No.', fieldErrors: { name: 'Required.' },
    });
    expect(calls('auth/refresh/')).toBe(0);
  });
});

describe('redirect target', () => {
  it.each(['/contacts', '/contacts?page=2'])('keeps %s', (path) => {
    expect(safeRedirect(path)).toBe(path);
  });
  it.each([undefined, 'https://evil.example', '//evil.example', '/\\evil.example', '/\t/evil.example', '/login', ['/a']])(
    'replaces %j', (path) => {
      expect(safeRedirect(path)).toBe('/dashboard');
    });
});

describe('sign-in page', () => {
  async function submit(response: () => unknown) {
    serve({ 'auth/login/': response, 'auth/refresh/': () => { throw failure(401); } });
    const page = await mountSuspended(Login, { route: '/login' });
    await page.get('form').trigger('submit');
    await flushPromises();
    return page;
  }

  it('shows field messages under their fields', async () => {
    const page = await submit(() => { throw failure(400, { errors: { email: ['Enter an email.'] } }); });
    expect(page.get('input[type="email"]').attributes('aria-invalid')).toBe('true');
    expect(page.text()).toContain('Enter an email.');
    expect(page.find('[role="alert"]').exists()).toBe(false);
  });

  it('shows other failures as one message', async () => {
    const page = await submit(() => { throw failure(401, { message: 'Email or password is incorrect.' }); });
    expect(page.get('[role="alert"]').text()).toBe('Email or password is incorrect.');
  });

  it('signs in', async () => {
    await submit(() => ({ access: 'token', user: USER }));
    expect(useAuthStore().isSignedIn).toBe(true);
  });
});
