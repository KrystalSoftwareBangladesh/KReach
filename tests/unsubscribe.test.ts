import { mountSuspended } from '@nuxt/test-utils/runtime';
import { flushPromises } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import Unsubscribe from '~/pages/unsubscribe/[token].vue';

const api = vi.hoisted(() => vi.fn());
vi.mock('~/utils/http', () => ({ http: api }));

const PATH = 'public/unsubscribe/abc/';
const calls = () => api.mock.calls.filter(([path]) => path === PATH).map(([, options]) => options.method);

beforeEach(() => {
  api.mockReset();
  api.mockImplementation(async (path: string, options: any) => {
    if (path !== PATH) throw { status: 401 };
    return { brand: 'Acme', address: 'r***@example.test', unsubscribed: options.method === 'POST' };
  });
});

describe('unsubscribe page', () => {
  it('changes nothing until the person confirms', async () => {
    const wrapper = await mountSuspended(Unsubscribe, { route: '/unsubscribe/abc' });
    await flushPromises();
    expect(calls()).toEqual(['GET']);
    await wrapper.find('button').trigger('click');
    await flushPromises();
    expect(calls()).toEqual(['GET', 'POST']);
    expect(wrapper.text()).toContain('will get no more emails from Acme');
  });
});
