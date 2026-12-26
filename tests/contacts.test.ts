import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ContactTable from '~/components/contact/ContactTable.vue';
import ImportPanel from '~/components/contact/ImportPanel.vue';
import SuppressForm from '~/components/contact/SuppressForm.vue';
import SuppressionTable from '~/components/contact/SuppressionTable.vue';
import type { Brand, Role } from '~/types/brand';

const api = vi.hoisted(() => vi.fn());
vi.mock('~/utils/http', () => ({ http: api }));

const brand = (role: Role = 'admin'): Brand => ({
  id: 1, name: 'Acme', role, slug: 'acme', timezone: 'Asia/Dhaka', country: 'BD', accent_color: '', is_active: true,
});
const page = <T>(results: T[]) => ({ count: results.length, total_pages: 1, current_page: 1, results });

const CONTACT = {
  id: 7, name: 'Rina', phone: '+8801812345678', email: '', sms_status: 'ok', email_status: 'no_address', lists: [],
};
const ENTRY = {
  id: 3, channel: 'sms', address: '+8801812345679', reason: 'manual', note: '', created_at: '2026-12-26T10:00:00Z',
  removed_at: null, removal_reason: '',
};
const PREVIEW = {
  committed: false, created: 2, updated: 0, unchanged: 0, suppressed: 1, leading_zero_added: 0,
  error_count: 1, errors: [{ line: 3, message: 'Not a valid phone number.' }],
};

let sent: { path: string; options: any }[] = [];

function serve(role: Role, overrides: Record<string, (options: any) => unknown> = {}) {
  api.mockImplementation(async (path: string, options: any) => {
    sent.push({ path, options });
    if (overrides[path]) return overrides[path](options);
    if (path === 'brands/') return page([brand(role)]);
    if (path === 'brands/1/contacts/') return page([CONTACT]);
    if (path === 'brands/1/suppressions/') return page([ENTRY]);
    return page([]);
  });
}

async function signIn(role: Role, overrides = {}) {
  serve(role, overrides);
  useAuthStore().user = { id: 1, email: 'u@example.test', name: '', is_superuser: false };
  useBrandStore();
  await flushPromises();
}

const button = (wrapper: any, text: string) =>
  wrapper.findAll('button').find((item: any) => item.text() === text);

beforeEach(async () => {
  useAuthStore().clear();
  useBrandStore();
  await flushPromises();
  api.mockReset();
  sent = [];
});
afterEach(() => vi.useRealTimers());

describe('roles on contact screens', () => {
  it.each([
    ['viewer', false, false],
    ['editor', true, false],
    ['admin', true, true],
  ] as const)('%s', async (role, edits, removes) => {
    await signIn(role);
    const contacts = await mountSuspended(ContactTable, { props: { brand: brand(role) } });
    const blocked = await mountSuspended(SuppressionTable, { props: { brand: brand(role) } });
    await flushPromises();
    expect(contacts.text()).toContain('Can message');
    expect(!!button(contacts, 'New contact')).toBe(edits);
    expect(!!button(blocked, 'Add')).toBe(edits);
    expect(!!button(blocked, 'Remove')).toBe(removes);
  });
});

describe('search', () => {
  it('does not reach the URL after the screen is gone', async () => {
    await signIn('admin');
    const contacts = await mountSuspended(ContactTable, { props: { brand: brand() } });
    await flushPromises();
    vi.useFakeTimers();
    await contacts.get('input[type="search"]').setValue('rina');
    contacts.unmount();
    await vi.advanceTimersByTimeAsync(1000);
    expect(useRouter().currentRoute.value.query.search).toBeUndefined();
  });
});

describe('import', () => {
  async function filled() {
    await signIn('editor', {
      'brands/1/contacts/import/': (options: any) => ({ ...PREVIEW, committed: options.body.commit }),
    });
    const panel = await mountSuspended(ImportPanel, { props: { brand: brand('editor') } });
    await panel.get('select').setValue('text');
    await panel.get('textarea').setValue('01812345678');
    await panel.get('form').trigger('submit');
    await flushPromises();
    return panel;
  }

  it('shows row errors before anything is imported', async () => {
    const panel = await filled();
    expect(panel.text()).toContain('nothing is saved yet');
    expect(panel.text()).toContain('Line 3: Not a valid phone number.');
    expect(sent.at(-1)!.options.body.commit).toBe(false);
  });

  it('drops the preview when anything changes', async () => {
    const panel = await filled();
    expect(button(panel, 'Import')).toBeDefined();
    await panel.get('textarea').setValue('01812345679');
    expect(button(panel, 'Import')).toBeUndefined();
    await panel.get('form').trigger('submit');
    await flushPromises();
    await panel.get('input[type="checkbox"]').setValue(true);
    expect(button(panel, 'Import')).toBeUndefined();
  });

  it('imports exactly what was previewed', async () => {
    const panel = await filled();
    await button(panel, 'Import')!.trigger('click');
    await flushPromises();
    const [preview, done] = sent.filter((call) => call.path.endsWith('import/'));
    expect(done!.options.body).toEqual({ ...preview!.options.body, commit: true });
    expect(panel.text()).toContain('Import finished');
  });
});

describe('do not message', () => {
  it('shows rows that were not added instead of plain success', async () => {
    await signIn('editor', {
      'brands/1/suppressions/': () => ({
        added: 0, existing: 0, invalid_count: 1, invalid: [{ line: 1, message: 'Not a phone number.' }],
      }),
    });
    const form = await mountSuspended(SuppressForm, { props: { brandId: 1 } });
    await form.get('select').setValue('text');
    await form.get('textarea').setValue('abc');
    await form.get('form').trigger('submit');
    await flushPromises();
    expect(form.text()).toContain('Added: 0');
    expect(form.text()).toContain('Line 1: Not a phone number.');
    expect(form.emitted('close')).toBeUndefined();
  });
});

describe('nested API errors', () => {
  it('are named by their path', () => {
    const error = toApiError({ status: 400, data: { errors: { consent: { source: ['Required.'] } } } });
    expect(error.fieldErrors).toEqual({ 'consent.source': 'Required.' });
  });
});
