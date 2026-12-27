import type { Channel, Page } from '~/types/brand';
import type { AudienceCounts, Campaign, CampaignInput } from '~/types/campaign';

export const useCampaignService = (brandId: number, channel: Channel) => {
  const { request } = useApiClient();
  const base = `brands/${brandId}/campaigns/`;

  return {
    list: (page: number, query: Record<string, string>, signal?: AbortSignal) =>
      request<Page<Campaign>>(base, { query: { ...query, channel, page }, signal }),
    get: (id: number) => request<Campaign>(`${base}${id}/`),
    save: (id: number | null, body: CampaignInput) =>
      request<Campaign>(id ? `${base}${id}/` : base, { method: id ? 'PATCH' : 'POST', body: { ...body, channel } }),
    remove: (id: number) => request<void>(`${base}${id}/`, { method: 'DELETE' }),
    audience: (id: number) => request<AudienceCounts>(`${base}${id}/audience/`),
    send: (id: number, scheduledAt: string | null) =>
      request<{ campaign: Campaign; warning: string }>(`${base}${id}/send/`, {
        method: 'POST',
        body: scheduledAt ? { scheduled_at: scheduledAt } : {},
      }),
    cancel: (id: number) => request<Campaign>(`${base}${id}/cancel/`, { method: 'POST' }),
  };
};
