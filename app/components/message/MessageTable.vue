<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core';

import type { Brand, Channel } from '~/types/brand';

/** The log, or one campaign's recipients. */
const props = defineProps<{ brand: Brand; channel: Channel; campaignId?: number; live?: boolean }>();

const service = useMessageService(props.brand.id, props.channel);
const { can } = usePermissions();
const list = reactive(useList(
  (page, signal, query) => service.list(
    page, props.campaignId ? { ...query, campaign: props.campaignId } : query, signal),
  ['status', 'search', 'period'],
));
const open = ref<number | null>(null);
const testing = ref(false);
const notice = ref('');

const statuses = ['waiting', 'queued', 'sending', 'sent', 'failed', 'skipped', 'cancelled'];
const search = ref(list.query.search ?? '');
let left = false;
const apply = useDebounceFn((value: string) => {
  if (!left) void list.setFilter('search', value.trim());
}, 300);
watch(search, apply);
onScopeDispose(() => (left = true));

// Keep looking while something on screen can still change.
usePoll(list.load, () =>
  !!props.live || list.items.some((item) => ['queued', 'sending'].includes(item.status)));

async function sent() {
  testing.value = false;
  notice.value = 'Test queued.';
  await list.load();
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div v-if="!campaignId" class="flex flex-wrap items-center justify-between gap-2">
      <h1 class="text-xl font-semibold">{{ CHANNEL_LABEL[channel] }} messages of {{ brand.name }}</h1>
      <UiButton v-if="can('send')" @click="testing = true; notice = ''">Send a test</UiButton>
    </div>
    <p v-if="notice" role="status" class="text-success">{{ notice }}</p>
    <div class="flex flex-wrap items-end gap-3 rounded-xl border bg-card px-3.5 py-2.5">
      <UiInput v-model="search" label="Search number or email" type="search" class="w-64 max-w-full" />
      <UiSelect
        label="Status"
        :options="[{ value: '', label: 'Any' }, ...statuses.map((value) => ({ value, label: STATUS_LABEL[value]! }))]"
        :model-value="list.query.status ?? ''"
        @update:model-value="(value: string) => list.setFilter('status', value)"
      />
      <UiSelect
        v-if="!campaignId"
        label="Period"
        :options="PERIODS"
        :model-value="list.query.period ?? 'all'"
        @update:model-value="(value: string) => list.setFilter('period', value === 'all' ? '' : value)"
      />
    </div>
    <UiTable
      :columns="['To', 'Name', 'Status', 'When', 'Actions']"
      :status="list.status"
      :rows="list.items.length"
      :error="list.error"
      empty-text="No messages."
      @retry="list.load()"
    >
      <tr v-for="item in list.items" :key="item.id">
        <td class="break-all px-4 py-2 tabular-nums">{{ item.address || '—' }}</td>
        <td class="px-4 py-2">{{ item.name || (item.is_test ? 'Test' : '—') }}</td>
        <td class="px-4 py-2">
          <MessageStatusBadge :status="item.status" />
          <p v-if="item.skip_reason || item.error" class="max-w-xs truncate text-xs text-muted-foreground">
            {{ SKIP_LABEL[item.skip_reason] ?? item.error }}
          </p>
        </td>
        <td class="whitespace-nowrap px-4 py-2">{{ formatDate(item.sent_at ?? item.created_at, brand.timezone) }}</td>
        <td class="px-4 py-2"><UiButton variant="outline" size="sm" @click="open = item.id">View</UiButton></td>
      </tr>
    </UiTable>
    <UiPagination :page="list.page" :total-pages="list.totalPages" :count="list.count" @change="list.setPage" />

    <MessageDetail v-if="open" :key="open" :brand="brand" :channel="channel" :id="open" @close="open = null" />
    <TestSendForm v-if="testing" :brand="brand" :channel="channel" @close="testing = false" @sent="sent" />
  </div>
</template>
