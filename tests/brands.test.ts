import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import BrandGate from '~/components/app/BrandGate.vue';
import AppNavigation from '~/components/app/AppNavigation.vue';
import SenderForm from '~/components/brand/SenderForm.vue';
import SenderList from '~/components/brand/SenderList.vue';
import type { Brand, Role } from '~/types/brand';

const api = vi.hoisted(() => vi.fn());
vi.mock('~/utils/http', () => ({ http: api }));

const brand = (id: number, name: string, role: Role = 'admin', active = true): Brand => ({
  id, name, role, slug: name, timezone: 'Asia/Dhaka', country: 'BD', accent_color: '', is_active: active,
});
const page = <T>(results: T[]) => ({ count: results.length, total_pages: 1, current_page: 1, results });

const SMTP = {
  key: 'smtp', channel: 'email', label: 'SMTP server',
  config: [{ name: 'host', label: 'Server', type: 'text', required: true, choices: [], binds_secrets: true }],
  secrets: [{ name: 'password', label: 'Password', type: 'text', required: true, choices: [], binds_secrets: false }],
};
const ACCOUNT = {
  id: 5, name: 'Mail', channel: 'email', provider: 'smtp', config: { host: 'smtp.example.test' },
  saved_credentials: ['password'], rate_limit_per_minute: 60,
};

let brandList: Brand[] = [];

function serve(overrides: Record<string, (options: any) => unknown> = {}) {
  api.mockImplementation(async (path: string, options: any) => {
    if (overrides[path]) return overrides[path](options);
    if (path === 'brands/') return page(brandList);
    if (path === 'sender-providers/') return [SMTP];
    return page([]);
  });
}

/** Signs in without the network and waits for that account's brands. */
async function signInAs(id: number, superuser = false) {
  useAuthStore().user = { id, email: `u${id}@example.test`, name: '', is_superuser: superuser };
  const store = useBrandStore();
  await flushPromises();
  return store;
}

beforeEach(async () => {
  useAuthStore().clear();
  useBrandStore();
  await flushPromises();
  api.mockReset();
  localStorage.clear();
  sessionStorage.clear();
  brandList = [brand(1, 'Acme'), brand(2, 'Globex', 'viewer'), brand(3, 'Closed', 'admin', false)];
  serve();
});

describe('brand store', () => {
  it('offers only active brands and remembers the choice', async () => {
    const store = await signInAs(1);
    expect(store.active.map((item) => item.name)).toEqual(['Acme', 'Globex']);
    store.select(2);
    expect(sessionStorage.getItem('kreach-brand')).toBe('2');
    expect(store.current?.name).toBe('Globex');
  });

  it('shows none of one account’s brands to the next', async () => {
    const store = await signInAs(1);
    brandList = [brand(9, 'Other')];
    useAuthStore().user = null;
    await flushPromises();
    expect(store.current).toBeNull();
    await signInAs(2);
    expect(store.brands.map((item) => item.name)).toEqual(['Other']);
  });

  it('ignores an answer that arrives after sign-out', async () => {
    let answer!: (value: unknown) => void;
    serve({ 'brands/': () => new Promise((resolve) => (answer = resolve)) });
    const store = await signInAs(1);
    useAuthStore().user = null;
    await flushPromises();
    answer(page(brandList));
    await flushPromises();
    expect(store.brands).toEqual([]);
  });

  it('does not report a failed load as having no brand', async () => {
    serve({ 'brands/': () => { throw Object.assign(new Error(), { status: 500 }); } });
    await signInAs(1);
    const gate = await mountSuspended(BrandGate, { props: { needs: 'senders.view' } });
    expect(gate.text()).toContain('Could not load your brands');
    expect(gate.text()).not.toContain('No brand yet');
  });
});

describe('switching brand', () => {
  it('never shows a late answer from the previous brand', async () => {
    let answer!: (value: unknown) => void;
    serve({
      'brands/1/sender-accounts/': () => new Promise((resolve) => (answer = resolve)),
      'brands/2/sender-accounts/': () => page([{ ...ACCOUNT, name: 'Globex mail' }]),
    });
    const store = await signInAs(1);
    const screen = await mountSuspended(
      defineComponent({
        setup: () => () =>
          h(BrandGate, { needs: 'senders.view' }, { default: ({ brand }: any) => h(SenderList, { brand }) }),
      }),
    );
    store.select(2);
    await flushPromises();
    answer(page([{ ...ACCOUNT, name: 'Acme mail' }]));
    await flushPromises();
    expect(screen.text()).toContain('Globex mail');
    expect(screen.text()).not.toContain('Acme mail');
  });
});

describe('roles', () => {
  it.each([
    ['admin', false, ['Sender accounts', 'Members'], ['Brands']],
    ['viewer', false, ['Sender accounts'], ['Members', 'Brands']],
    ['admin', true, ['Sender accounts', 'Members', 'Brands'], []],
  ] as const)('%s (superuser %s) sees its own links', async (role, superuser, shown, hidden) => {
    brandList = [brand(1, 'Acme', role)];
    await signInAs(1, superuser);
    const text = (await mountSuspended(AppNavigation)).text();
    for (const label of shown) expect(text).toContain(label);
    for (const label of hidden) expect(text).not.toContain(label);
  });

  it('gives a viewer no controls on sender accounts', async () => {
    brandList = [brand(1, 'Acme', 'viewer')];
    serve({ 'brands/1/sender-accounts/': () => page([ACCOUNT]) });
    await signInAs(1);
    const list = await mountSuspended(SenderList, { props: { brand: brandList[0]! } });
    await flushPromises();
    expect(list.text()).toContain('Mail');
    expect(list.text()).not.toContain('New sender');
    expect(list.text()).not.toContain('Edit');
  });
});

describe('sender form', () => {
  async function edit(sent: unknown[]) {
    serve({
      'brands/1/sender-accounts/5/': (options) => {
        if (options.method === 'PATCH') sent.push(options.body);
        return ACCOUNT;
      },
    });
    await signInAs(1);
    const form = await mountSuspended(SenderForm, { props: { brandId: 1, id: 5 } });
    await flushPromises();
    return form;
  }

  it('leaves a blank password out, so the saved one is kept', async () => {
    const sent: any[] = [];
    const form = await edit(sent);
    expect((form.get('input[type="password"]').element as HTMLInputElement).value).toBe('');
    expect(form.text()).toContain('Leave empty to keep it');
    await form.get('form').trigger('submit');
    await flushPromises();
    expect(sent[0].credentials).toEqual({});
    expect(sent[0].config).toEqual({ host: 'smtp.example.test' });
  });

  it('asks for the password again when the server changes', async () => {
    const form = await edit([]);
    const host = form.findAll('input').find((input) => input.element.value === 'smtp.example.test')!;
    await host.setValue('other.example.test');
    expect(form.text()).toContain('Enter it again');
  });

  it('cannot be saved when the account did not load', async () => {
    serve({ 'brands/1/sender-accounts/5/': () => { throw Object.assign(new Error(), { status: 500 }); } });
    await signInAs(1);
    const form = await mountSuspended(SenderForm, { props: { brandId: 1, id: 5 } });
    await flushPromises();
    expect(form.find('form').exists()).toBe(false);
  });
});
