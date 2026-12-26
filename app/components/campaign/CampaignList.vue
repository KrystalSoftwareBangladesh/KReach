<script setup lang="ts">
import type { Brand, Channel } from '~/types/brand';
import type { Campaign } from '~/types/campaign';

const props = defineProps<{ brand: Brand; channel: Channel }>();

const service = useCampaignService(props.brand.id, props.channel);
const { can } = usePermissions();
const list = reactive(useList((page, signal, query) => service.list(page, query, signal), ['status']));
const creating = ref(false);
const statuses = ['draft', 'scheduled', 'sending', 'completed', 'cancelled'];

usePoll(list.load, () => list.items.some((item) => ['scheduled', 'sending'].includes(item.status)));

const created = (campaign: Campaign) => navigateTo(`/${props.channel}/campaigns/${campaign.id}`);
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h1 class="text-xl font-semibold">{{ CHANNEL_LABEL[channel] }} campaigns of {{ brand.name }}</h1>
      <UiButton v-if="can('content.manage')" @click="creating = true">New campaign</UiButton>
    </div>
    <div class="flex flex-wrap items-end gap-3 rounded-xl border bg-card px-3.5 py-2.5">
      <UiSelect
        label="Status"
        :options="[{ value: '', label: 'Any' }, ...statuses.map((value) => ({ value, label: STATUS_LABEL[value]! }))]"
        :model-value="list.query.status ?? ''"
        @update:model-value="(value: string) => list.setFilter('status', value)"
      />
    </div>
    <UiTable
      :columns="['Name', 'Status', 'Sent', 'Failed', 'Skipped', 'Scheduled']"
      :status="list.status"
      :rows="list.items.length"
      :error="list.error"
      empty-text="No campaigns yet."
      @retry="list.load()"
    >
      <tr v-for="item in list.items" :key="item.id">
        <td class="px-4 py-2 font-medium">
          <NuxtLink :to="`/${channel}/campaigns/${item.id}`" class="text-primary underline">{{ item.name }}</NuxtLink>
        </td>
        <td class="px-4 py-2">
          <MessageStatusBadge :status="item.status" />
          <span v-if="item.stalled" class="ml-2 text-xs font-medium text-warning">Stalled</span>
        </td>
        <td class="px-4 py-2 tabular-nums">{{ item.counts.sent }} of {{ item.counts.total }}</td>
        <td class="px-4 py-2 tabular-nums">{{ item.counts.failed }}</td>
        <td class="px-4 py-2 tabular-nums">{{ item.counts.skipped }}</td>
        <td class="whitespace-nowrap px-4 py-2">{{ formatDate(item.scheduled_at, brand.timezone) }}</td>
      </tr>
    </UiTable>
    <UiPagination :page="list.page" :total-pages="list.totalPages" :count="list.count" @change="list.setPage" />
    <CampaignForm
      v-if="creating"
      :brand="brand"
      :channel="channel"
      @close="creating = false"
      @saved="created"
    />
  </div>
</template>
