import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import SummaryBoard from '~/components/app/SummaryBoard.vue';
import type { Brand } from '~/types/brand';

const api = vi.hoisted(() => vi.fn());
vi.mock('~/utils/http', () => ({ http: api }));

const brand: Brand = {
  id: 1, name: 'Acme', role: 'viewer', slug: 'acme', timezone: 'Asia/Dhaka', country: 'BD', accent_color: '',
  is_active: true,
};
const channel = (stalled: number) => ({
  messages: { waiting: 0, queued: 0, sending: 0, sent: 12, failed: 1, skipped: 0, cancelled: 0 },
  failure_rate: 1 / 13, campaigns: { draft: 0, scheduled: 0, sending: 1, completed: 0, cancelled: 0 }, stalled,
  unsubscribed: 0, do_not_message: 0,
});

beforeEach(() => {
  api.mockReset();
  api.mockResolvedValue({ contacts: 3, lists: 1, sms: channel(1), email: channel(0) });
});

describe('dashboard', () => {
  it('shows the counts and warns about a stalled campaign', async () => {
    const wrapper = await mountSuspended(SummaryBoard, { props: { brand } });
    await flushPromises();
    expect(wrapper.text()).toContain('3 contacts');
    expect(wrapper.text()).toContain('7.7%');
    expect(wrapper.findAll('[role="alert"]')).toHaveLength(1);
  });
});
