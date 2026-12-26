<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core';

import type { Brand } from '~/types/brand';
import type { Suppression } from '~/types/contact';

const props = defineProps<{ brand: Brand }>();

const REASONS = { manual: 'Added by staff', unsubscribe: 'Unsubscribed', bounce: 'Bounced' };
const service = useContactService(props.brand.id);
const { can } = usePermissions();
const { dialog, open, close } = useDialogQuery();
const list = reactive(
  useList((page, signal, query) => service.suppressions(page, query, signal), ['search', 'channel', 'removed']),
);
const showingRemoved = computed(() => list.query.removed === 'true');

const target = ref<Suppression | null>(null);
const reason = ref('');
const failure = ref('');
const busy = ref(false);

const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: props.brand.timezone });

const search = ref(list.query.search ?? '');
let left = false;
const applySearch = useDebounceFn((value: string) => {
  if (!left) void list.setFilter('search', value.trim());
}, 300);
watch(search, applySearch);
// Following a link can change the URL under the box.
watch(
  () => list.query.search ?? '',
  (value) => {
    if (value !== search.value.trim()) search.value = value;
  },
);
onScopeDispose(() => (left = true));

async function remove() {
  busy.value = true;
  failure.value = '';
  try {
    await service.unsuppress(target.value!.id, reason.value);
    target.value = null;
    await list.load();
  } catch (error) {
    const found = formErrors(error, ['reason']);
    failure.value = found.fields.reason ?? found.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between gap-2">
      <h1 class="text-xl font-semibold">Do not message: {{ brand.name }}</h1>
      <UiButton v-if="can('contacts.manage')" @click="open('new')">Add</UiButton>
    </div>

    <div class="flex flex-wrap items-end gap-3 rounded-xl border bg-card px-3.5 py-2.5">
      <UiInput v-model="search" label="Search number or email" type="search" class="w-64 max-w-full" />
      <UiSelect
        label="Channel"
        :options="[{ value: '', label: 'SMS and email' }, { value: 'sms', label: 'SMS' }, { value: 'email', label: 'Email' }]"
        :model-value="list.query.channel ?? ''"
        @update:model-value="(value: string) => list.setFilter('channel', value)"
      />
      <UiCheckbox
        label="Show removed entries"
        class="mb-2.5"
        :model-value="showingRemoved"
        @update:model-value="(on: boolean) => list.setFilter('removed', on ? 'true' : '')"
      />
    </div>

    <UiTable
      :columns="['Address', 'Channel', showingRemoved ? 'Why removed' : 'Why', showingRemoved ? 'Removed' : 'Added', ...(can('suppressions.remove') && !showingRemoved ? ['Actions'] : [])]"
      :status="list.status"
      :rows="list.items.length"
      :error="list.error"
      :empty-text="list.query.search || list.query.channel ? 'Nothing matches.' : 'Nothing here.'"
      @retry="list.load()"
    >
      <tr v-for="entry in list.items" :key="entry.id">
        <td class="px-4 py-2 font-medium tabular-nums">{{ entry.address }}</td>
        <td class="px-4 py-2">{{ entry.channel === 'sms' ? 'SMS' : 'Email' }}</td>
        <td class="px-4 py-2">
          <p>{{ showingRemoved ? entry.removal_reason : REASONS[entry.reason] }}</p>
          <p v-if="entry.note && !showingRemoved" class="text-xs text-muted-foreground">{{ entry.note }}</p>
        </td>
        <td class="whitespace-nowrap px-4 py-2">{{ date.format(new Date((showingRemoved && entry.removed_at) || entry.created_at)) }}</td>
        <td v-if="can('suppressions.remove') && !showingRemoved" class="px-4 py-2">
          <UiButton variant="ghost" size="sm" @click="target = entry; reason = ''; failure = ''">Remove</UiButton>
        </td>
      </tr>
    </UiTable>
    <UiPagination :page="list.page" :total-pages="list.totalPages" :count="list.count" @change="list.setPage" />

    <SuppressForm v-if="dialog === 'new' && can('contacts.manage')" :brand-id="brand.id" @close="close" @added="list.load()" />
    <UiDialog v-if="target" title="Remove from do not message" :dirty="!!reason" @close="target = null">
      <form class="flex flex-col gap-3" novalidate @submit.prevent="remove">
        <p>{{ brand.name }} will be able to message {{ target.address }} again.</p>
        <UiInput v-model="reason" label="Why?" maxlength="200" :error="failure" />
        <div class="flex justify-end">
          <UiButton type="submit" variant="destructive" :busy="busy">Remove</UiButton>
        </div>
      </form>
    </UiDialog>
  </div>
</template>
