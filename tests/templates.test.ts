import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import ContentFields from '~/components/message/ContentFields.vue';

const api = vi.hoisted(() => vi.fn());
vi.mock('~/utils/http', () => ({ http: api }));

beforeEach(() => {
  api.mockReset();
});

const mount = async (channel: 'sms' | 'email', body: string) => {
  const wrapper = await mountSuspended(ContentFields, {
    props: { brandId: 1, channel, modelValue: { subject: 's', body } },
  });
  await flushPromises();
  return wrapper;
};

describe('content preview', () => {
  it('shows the server count for an SMS', async () => {
    api.mockResolvedValue({ subject: '', body: 'Hi Rina', characters: 7, encoding: 'GSM-7', parts: 1 });
    const wrapper = await mount('sms', 'Hi {{first_name}}');
    expect(wrapper.text()).toContain('7 characters · GSM-7 · 1 SMS');
  });

  it('keeps email HTML inside a sandbox', async () => {
    api.mockResolvedValue({ subject: 's', body: '<p>x</p>', characters: 8, encoding: '', parts: 1 });
    const frame = (await mount('email', '<p>x</p>')).find('iframe');
    expect(frame.attributes('sandbox')).toBe('');
    expect(frame.attributes('srcdoc')).toBe('<p>x</p>');
  });

  it('shows why content was refused', async () => {
    api.mockRejectedValue({ status: 400, data: { errors: { body: ['Unknown placeholder: {{x}}.'] } } });
    expect((await mount('sms', '{{x}}')).text()).toContain('Unknown placeholder');
  });
});
