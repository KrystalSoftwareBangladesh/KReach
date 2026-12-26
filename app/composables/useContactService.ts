import type { Page } from '~/types/brand';
import type {
  Contact,
  ContactInput,
  ContactList,
  ImportOptions,
  ImportResult,
  Suppression,
  SuppressionResult,
  Upload,
} from '~/types/contact';

function formData(upload: { file: { name: string; data: Blob } }, fields: object) {
  const body = new FormData();
  body.append('file', upload.file.data, upload.file.name);
  for (const [name, value] of Object.entries(fields)) {
    for (const item of [value].flat()) {
      if (item !== undefined) body.append(name, String(item));
    }
  }
  return body;
}

/** Bound to one brand, so a late save can never reach another. */
export const useContactService = (brandId: number) => {
  const { request } = useApiClient();
  const base = `brands/${brandId}`;
  const lists = `${base}/contact-lists/`;

  return {
    list: (page: number, query: Record<string, string>, signal?: AbortSignal) =>
      request<Page<Contact>>(`${base}/contacts/`, { query: { ...query, page }, signal }),
    get: (id: number) => request<Contact>(`${base}/contacts/${id}/`),
    create: (body: ContactInput) => request<Contact>(`${base}/contacts/`, { method: 'POST', body }),
    update: (id: number, body: ContactInput) =>
      request<Contact>(`${base}/contacts/${id}/`, { method: 'PATCH', body }),
    remove: (id: number) => request<void>(`${base}/contacts/${id}/`, { method: 'DELETE' }),

    import(upload: Upload, options: ImportOptions) {
      const body = 'file' in upload ? formData(upload, options) : { ...options, text: upload.text };
      return request<ImportResult>(`${base}/contacts/import/`, { method: 'POST', body });
    },

    listPage: (page: number, signal?: AbortSignal) =>
      request<Page<ContactList>>(lists, { query: { page }, signal }),
    async allLists(): Promise<ContactList[]> {
      const all: ContactList[] = [];
      for (let page = 1; ; page++) {
        const result = await request<Page<ContactList>>(lists, { query: { page, page_size: 100 } });
        all.push(...result.results);
        if (page >= result.total_pages) return all;
      }
    },
    saveList: (id: number | null, name: string) =>
      request<ContactList>(id ? `${lists}${id}/` : lists, { method: id ? 'PATCH' : 'POST', body: { name } }),
    removeList: (id: number) => request<void>(`${lists}${id}/`, { method: 'DELETE' }),
    changeList: (id: number, action: 'add' | 'remove', contactIds: number[]) =>
      request<void>(`${lists}${id}/${action}-contacts/`, { method: 'POST', body: { contact_ids: contactIds } }),

    suppressions: (page: number, query: Record<string, string>, signal?: AbortSignal) =>
      request<Page<Suppression>>(`${base}/suppressions/`, { query: { ...query, page }, signal }),
    suppress(upload: Upload, options: { note: string; add_leading_zero: boolean }) {
      const body = 'file' in upload ? formData(upload, options) : { ...options, addresses: upload.text };
      return request<SuppressionResult>(`${base}/suppressions/`, { method: 'POST', body });
    },
    unsuppress: (id: number, reason: string) =>
      request<Suppression>(`${base}/suppressions/${id}/remove/`, { method: 'POST', body: { reason } }),
  };
};
