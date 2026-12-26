import type { Brand, BrandInput, Page } from '~/types/brand';

export const useBrandService = () => {
  const { request } = useApiClient();

  return {
    async all(): Promise<Brand[]> {
      const brands: Brand[] = [];
      for (let page = 1; ; page++) {
        const result = await request<Page<Brand>>('brands/', { query: { page, page_size: 100 } });
        brands.push(...result.results);
        if (page >= result.total_pages) return brands;
      }
    },
    list: (page: number, signal?: AbortSignal) =>
      request<Page<Brand>>('brands/', { query: { page }, signal }),
    get: (id: number) => request<Brand>(`brands/${id}/`),
    create: (body: BrandInput) => request<Brand>('brands/', { method: 'POST', body }),
    update: (id: number, body: BrandInput) =>
      request<Brand>(`brands/${id}/`, { method: 'PATCH', body }),
    setActive: (id: number, active: boolean) =>
      request<Brand>(`brands/${id}/${active ? 'restore' : 'deactivate'}/`, { method: 'POST' }),
  };
};
