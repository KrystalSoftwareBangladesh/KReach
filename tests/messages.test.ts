import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import MessageTable from '~/components/message/MessageTable.vue';
import type { Brand, Role } from '~/types/brand';

const api = vi.hoisted(() => vi.fn());
vi.mock('~/utils/http', () => ({ http: api }));

const brand: Brand = {
  id: 1, name: 'Acme', role: 'viewer', slug: 'acme', timezone: 'Asia/Dhaka', country: 'BD', accent_color: '',
  is_active: true,
};
const page = <T>(results: T[]) => ({ count: results.length, total_pages: 1, current_page: 1, results });

async function mount(role: Role) {
  api.mockImplementation(async (path: string) =>
    path === 'brands/'
      ? page([{ ...brand, role }])
      : page([{
        id: 1, channel: 'sms', address: '+8801812345678', name: '', status: 'skipped', is_test: false,
        skip_reason: 'suppressed', error: '', created_at: '2026-12-26T18:30:00Z', sent_at: null,
      }]));
  useAuthStore().user = { id: 1, email: 'u@example.test', name: '', is_superuser: false };
  useBrandStore();
  await flushPromises();
  const wrapper = await mountSuspended(MessageTable, { props: { brand, channel: 'sms' }, route: '/sms/messages' });
  await flushPromises();
  return wrapper;
}

beforeEach(async () => {
  useAuthStore().clear();
  useBrandStore();
  await flushPromises();
  api.mockReset();
});

describe('message log', () => {
  it('shows the reason and the brand local time', async () => {
    const wrapper = await mount('viewer');
    // The status badge renders, not an unknown element.
    expect(wrapper.find('tbody').text()).toContain('Skipped');
    expect(wrapper.text()).toContain('Do not message');
    expect(wrapper.text()).toContain('27 Dec 2026, 00:30');
    expect(wrapper.text()).not.toContain('Send a test');
  });

  it('offers a test send to a sender', async () => {
    expect((await mount('sender')).text()).toContain('Send a test');
  });
});
