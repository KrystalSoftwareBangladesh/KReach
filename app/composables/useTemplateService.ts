import type { Channel, Page } from '~/types/brand';
import type { Content, Preview, Template } from '~/types/messaging';

/** Bound to one brand and channel. */
export const useTemplateService = (brandId: number, channel: Channel) => {
  const { request } = useApiClient();
  const base = `brands/${brandId}/templates/`;

  return {
    list: (page: number, signal?: AbortSignal, pageSize?: number) =>
      request<Page<Template>>(base, { query: { channel, page, page_size: pageSize }, signal }),
    get: (id: number) => request<Template>(`${base}${id}/`),
    save: (id: number | null, body: Content & { name: string }) =>
      request<Template>(id ? `${base}${id}/` : base, { method: id ? 'PATCH' : 'POST', body: { ...body, channel } }),
    remove: (id: number) => request<void>(`${base}${id}/`, { method: 'DELETE' }),
    preview: (content: Content, sampleName: string, signal?: AbortSignal) =>
      request<Preview>(`${base}preview/`, {
        method: 'POST',
        body: { ...content, channel, sample_name: sampleName },
        signal,
      }),
  };
};
