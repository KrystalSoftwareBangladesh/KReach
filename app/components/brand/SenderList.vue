<script setup lang="ts">
import type { Brand, SenderAccount } from '~/types/brand';

const props = defineProps<{ brand: Brand }>();

const service = useSenderService(props.brand.id);
const { can } = usePermissions();
const { dialog, open, close } = useDialogQuery();
const list = reactive(useList((page, signal) => service.list(page, signal)));
const manages = computed(() => can('senders.manage'));

const target = ref<SenderAccount | null>(null);
const failure = ref('');
const busy = ref(false);

async function saved() {
  await close();
  await list.load();
}

async function remove(account: SenderAccount) {
  busy.value = true;
  failure.value = '';
  try {
    await service.remove(account.id);
    target.value = null;
    await list.load();
  } catch (error) {
    failure.value = toApiError(error).message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between gap-2">
      <h1 class="text-xl font-semibold">Sender accounts of {{ brand.name }}</h1>
      <UiButton v-if="manages" @click="open('new')">New sender</UiButton>
    </div>
    <UiTable
      :columns="manages ? ['Name', 'Channel', 'Provider', 'Actions'] : ['Name', 'Channel', 'Provider']"
      :status="list.status"
      :rows="list.items.length"
      :error="list.error"
      empty-text="No sender accounts yet."
      @retry="list.load()"
    >
      <tr v-for="account in list.items" :key="account.id">
        <td class="px-4 py-2 font-medium">{{ account.name }}</td>
        <td class="px-4 py-2">{{ account.channel === 'sms' ? 'SMS' : 'Email' }}</td>
        <td class="px-4 py-2">{{ account.provider }}</td>
        <td v-if="manages" class="px-4 py-2">
          <div class="flex gap-2">
            <UiButton variant="outline" size="sm" @click="open(account.id)">Edit</UiButton>
            <UiButton variant="ghost" size="sm" @click="target = account; failure = ''">Delete</UiButton>
          </div>
        </td>
      </tr>
    </UiTable>
    <UiPagination :page="list.page" :total-pages="list.totalPages" :count="list.count" @change="list.setPage" />
    <SenderForm
      v-if="dialog && manages"
      :key="dialog"
      :brand-id="brand.id"
      :id="dialog === 'new' ? null : Number(dialog)"
      @close="close"
      @saved="saved"
    />
    <UiConfirm
      v-if="target"
      title="Delete sender account"
      confirm-label="Delete"
      :busy="busy"
      :error="failure"
      @close="target = null"
      @confirm="remove(target)"
    >
      {{ target.name }} will no longer be available for {{ brand.name }}.
    </UiConfirm>
  </div>
</template>
