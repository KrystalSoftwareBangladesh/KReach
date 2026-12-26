import type { Member, Page, Role } from '~/types/brand';

/** Bound to one brand, so a late save can never reach another. */
export const useMemberService = (brandId: number) => {
  const { request } = useApiClient();
  const base = `brands/${brandId}/members/`;

  return {
    list: (page: number, signal?: AbortSignal) =>
      request<Page<Member>>(base, { query: { page }, signal }),
    add: (email: string, role: Role) =>
      request<Member>(base, { method: 'POST', body: { email, role } }),
    setRole: (id: number, role: Role) =>
      request<Member>(`${base}${id}/`, { method: 'PATCH', body: { role } }),
    remove: (id: number) => request<void>(`${base}${id}/`, { method: 'DELETE' }),
  };
};
