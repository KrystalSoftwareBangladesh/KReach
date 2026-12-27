import type { Channel, Page } from '~/types/brand';
import type { Message, MessageDetail, TestSend } from '~/types/messaging';

export const useMessageService = (brandId: number, channel: Channel) => {
  const { request } = useApiClient();
  const base = `brands/${brandId}/messages/`;

  return {
    list: (page: number, query: Record<string, string | number>, signal?: AbortSignal) =>
      request<Page<Message>>(base, { query: { ...query, channel, page }, signal }),
    get: (id: number) => request<MessageDetail>(`${base}${id}/`),
    test: (body: TestSend) => request<MessageDetail>(`${base}test/`, { method: 'POST', body }),
    delivery: (id: number) => request<{ report: unknown }>(`${base}${id}/delivery/`, { method: 'POST' }),
  };
};
