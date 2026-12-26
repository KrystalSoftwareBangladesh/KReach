import type { Page } from '~/types/brand';

/**
 * A paginated list whose page number and filters live in the URL. `filters`
 * names the query keys the fetcher depends on.
 */
export function useList<T>(
  fetcher: (page: number, signal: AbortSignal, query: Record<string, string>) => Promise<Page<T>>,
  filters: string[] = [],
) {
  const route = useRoute();
  const router = useRouter();
  const path = route.path;
  const page = computed(() => Math.max(1, Number(route.query.page) || 1));

  const items = shallowRef<T[]>([]);
  const count = ref(0);
  const totalPages = ref(1);
  const status = ref<'loading' | 'ready' | 'failed'>('loading');
  const error = ref('');
  let controller: AbortController | null = null;

  const query = computed(() =>
    Object.fromEntries(
      filters.flatMap((key) => {
        const value = route.query[key];
        return typeof value === 'string' && value ? [[key, value]] : [];
      }),
    ),
  );

  /** A changed filter starts again from the first page. */
  function setFilter(key: string, value: string) {
    if (route.path !== path) return;
    return router.replace({ query: { ...route.query, [key]: value || undefined, page: undefined } });
  }

  const setPage = (next: number) =>
    router.replace({ query: { ...route.query, page: next > 1 ? String(next) : undefined } });

  async function load() {
    controller?.abort();
    const mine = (controller = new AbortController());
    try {
      const result = await fetcher(page.value, mine.signal, query.value);
      if (mine.signal.aborted) return;
      items.value = result.results;
      count.value = result.count;
      totalPages.value = result.total_pages;
      status.value = 'ready';
    } catch (failure) {
      if (mine.signal.aborted) return;
      // The last row of the last page was removed.
      if (toApiError(failure).status === 404 && page.value > 1) return setPage(page.value - 1);
      error.value = toApiError(failure).message;
      status.value = 'failed';
    }
  }

  watch(
    () => JSON.stringify([page.value, query.value]),
    () => {
      if (route.path === path) void load();
    },
  );
  onScopeDispose(() => controller?.abort());
  void load();

  return { items, count, totalPages, page, status, error, query, load, setPage, setFilter };
}
