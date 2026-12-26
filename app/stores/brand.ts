import type { Brand } from '~/types/brand';

const KEY = 'kreach-brand';

/** This tab's choice first, then the last one made in any tab. */
function savedChoice(): number {
  return Number(sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY));
}

export const useBrandStore = defineStore('brand', () => {
  const service = useBrandService();
  const auth = useAuthStore();

  const brands = ref<Brand[]>([]);
  const status = ref<'idle' | 'loading' | 'ready' | 'failed'>('idle');
  const error = ref('');
  const chosen = ref(0);
  let generation = 0;

  const active = computed(() => brands.value.filter((brand) => brand.is_active));
  const current = computed(
    () => active.value.find((brand) => brand.id === chosen.value) ?? active.value[0] ?? null,
  );

  function select(id: number) {
    chosen.value = id;
    sessionStorage.setItem(KEY, String(id));
    localStorage.setItem(KEY, String(id));
  }

  /** A reload keeps showing the list it has until the new one arrives. */
  async function load() {
    const mine = ++generation;
    if (status.value !== 'ready') status.value = 'loading';
    try {
      const result = await service.all();
      if (mine !== generation) return;
      brands.value = result;
      chosen.value ||= savedChoice();
      status.value = 'ready';
      if (current.value) select(current.value.id);
    } catch (failure) {
      if (mine !== generation) return;
      error.value = toApiError(failure).message;
      status.value = 'failed';
    }
  }

  // Another account must never see the previous one's brands.
  watch(
    () => auth.user?.id,
    (id) => {
      generation++;
      brands.value = [];
      chosen.value = 0;
      status.value = 'idle';
      if (id) void load();
    },
    { immediate: true },
  );

  return { brands, active, current, status, error, select, load };
});
