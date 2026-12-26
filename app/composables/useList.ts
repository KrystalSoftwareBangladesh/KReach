import type { Page } from '~/types/brand';

/** A paginated list whose page number lives in the URL. */
export function useList<T>(fetcher: (page: number, signal: AbortSignal) => Promise<Page<T>>) {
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

  const setPage = (next: number) =>
    router.replace({ query: { ...route.query, page: next > 1 ? String(next) : undefined } });

  async function load() {
    controller?.abort();
    const mine = (controller = new AbortController());
    try {
      const result = await fetcher(page.value, mine.signal);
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

  watch(page, () => {
    if (route.path === path) void load();
  });
  onScopeDispose(() => controller?.abort());
  void load();

  return { items, count, totalPages, page, status, error, load, setPage };
}
