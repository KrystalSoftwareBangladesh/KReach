import type { Page, Provider, SenderAccount, SenderInput } from '~/types/brand';

export const useSenderService = (brandId: number) => {
  const { request } = useApiClient();
  const base = `brands/${brandId}/sender-accounts/`;

  return {
    list: (page: number, signal?: AbortSignal) =>
      request<Page<SenderAccount>>(base, { query: { page }, signal }),
    get: (id: number) => request<SenderAccount>(`${base}${id}/`),
    providers: () => request<Provider[]>('sender-providers/'),
    create: (body: SenderInput) => request<SenderAccount>(base, { method: 'POST', body }),
    update: (id: number, body: SenderInput) =>
      request<SenderAccount>(`${base}${id}/`, { method: 'PATCH', body }),
    remove: (id: number) => request<void>(`${base}${id}/`, { method: 'DELETE' }),
  };
};
