import type { Channel, SenderAccount } from '~/types/brand';

/** Every sender of a channel, as select options. */
export function useSenders(brandId: number, channel: Channel) {
  const service = useSenderService(brandId);
  const senders = ref<SenderAccount[]>([]);
  const failed = ref(false);

  async function load() {
    failed.value = false;
    try {
      const all: SenderAccount[] = [];
      for (let page = 1; ; page++) {
        const result = await service.list(page);
        all.push(...result.results);
        if (page >= result.total_pages) break;
      }
      senders.value = all.filter((sender) => sender.channel === channel);
    } catch {
      failed.value = true;
    }
  }
  void load();

  const options = computed(() => senders.value.map((item) => ({ value: String(item.id), label: item.name })));
  return { senders, options, failed, load };
}
