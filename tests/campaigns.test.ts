import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import CampaignDetail from '~/components/campaign/CampaignDetail.vue';
import type { Brand, Role } from '~/types/brand';

const api = vi.hoisted(() => vi.fn());
vi.mock('~/utils/http', () => ({ http: api }));

const brand: Brand = {
  id: 1, name: 'Acme', role: 'viewer', slug: 'acme', timezone: 'Asia/Dhaka', country: 'BD', accent_color: '',
  is_active: true,
};
const page = <T>(results: T[]) => ({ count: results.length, total_pages: 1, current_page: 1, results });
const campaign = (status: string) => ({
  id: 5, channel: 'sms', name: 'Sale', status, sender_id: 1, subject: '', body: 'Hi', masked: true, audience: 'all',
  list_ids: [], contact_ids: [], batch_size: 100, batch_gap_seconds: 60, scheduled_at: null, completed_at: null,
  stalled: false,
  counts: { total: 0, waiting: 0, queued: 0, sending: 0, sent: 0, failed: 0, skipped: 0, cancelled: 0 },
});

let posted: { path: string; body: unknown }[] = [];

async function mount(role: Role, status: string) {
  api.mockImplementation(async (path: string, options: any) => {
    if (options.method === 'POST') posted.push({ path, body: options.body });
    if (path === 'brands/') return page([{ ...brand, role }]);
    if (path === 'brands/1/campaigns/5/') return campaign(status);
    if (path === 'brands/1/campaigns/5/audience/') {
      return { total: 3, sendable: 2, no_address: 0, no_consent: 1, suppressed: 0 };
    }
    if (path === 'brands/1/campaigns/5/send/') return { campaign: campaign('scheduled'), warning: 'Quiet hours.' };
    return page([]);
  });
  useAuthStore().user = { id: 1, email: 'u@example.test', name: '', is_superuser: false };
  useBrandStore();
  await flushPromises();
  const wrapper = await mountSuspended(CampaignDetail, { props: { brand, channel: 'sms', id: 5 } });
  await flushPromises();
  return wrapper;
}

const button = (wrapper: any, text: string) =>
  wrapper.findAll('button').find((item: any) => item.text() === text);

beforeEach(async () => {
  useAuthStore().clear();
  useBrandStore();
  await flushPromises();
  api.mockReset();
  posted = [];
});

describe('campaign', () => {
  it('sends only after a confirmation', async () => {
    const wrapper = await mount('sender', 'draft');
    expect(wrapper.text()).toContain('2 of 3 will be messaged');
    await button(wrapper, 'Send now')!.trigger('click');
    expect(posted).toHaveLength(0);
    const confirm = wrapper.findAll('dialog button').find((item) => item.text() === 'Send now')!;
    await confirm.trigger('click');
    await flushPromises();
    expect(posted).toEqual([{ path: 'brands/1/campaigns/5/send/', body: {} }]);
    expect(wrapper.text()).toContain('Quiet hours.');
  });

  it('gives an editor no way to send or to change a scheduled campaign', async () => {
    const wrapper = await mount('editor', 'scheduled');
    for (const label of ['Send now', 'Edit', 'Cancel campaign']) expect(button(wrapper, label)).toBeUndefined();
  });
});
