<script setup lang="ts">
import type { Brand } from '~/types/brand';

const service = useBrandService();
const brands = useBrandStore();
const { dialog, open, close } = useDialogQuery();
const list = reactive(useList((page, signal) => service.list(page, signal)));

const target = ref<Brand | null>(null);
const busy = ref(false);
const failure = ref('');

async function refresh() {
  await Promise.all([list.load(), brands.load()]);
}

async function saved() {
  await close();
  await refresh();
}

async function setActive(brand: Brand, active: boolean) {
  busy.value = true;
  failure.value = '';
  try {
    await service.setActive(brand.id, active);
    target.value = null;
    await refresh();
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
      <h1 class="text-xl font-semibold">Brands</h1>
      <UiButton @click="open('new')">New brand</UiButton>
    </div>
    <p v-if="failure && !target" role="alert" class="text-destructive">{{ failure }}</p>
    <UiTable
      :columns="['Name', 'Time zone', 'Country', 'State', 'Actions']"
      :status="list.status"
      :rows="list.items.length"
      :error="list.error"
      empty-text="No brands yet. Create your first one."
      @retry="list.load()"
    >
      <tr v-for="brand in list.items" :key="brand.id">
        <td class="px-4 py-2 font-medium">{{ brand.name }}</td>
        <td class="px-4 py-2">{{ brand.timezone }}</td>
        <td class="px-4 py-2">{{ brand.country }}</td>
        <td class="px-4 py-2">{{ brand.is_active ? 'Active' : 'Inactive' }}</td>
        <td class="px-4 py-2">
          <div class="flex gap-2">
            <UiButton variant="outline" size="sm" @click="open(brand.id)">Edit</UiButton>
            <UiButton v-if="brand.is_active" variant="ghost" size="sm" @click="target = brand; failure = ''">
              Deactivate
            </UiButton>
            <UiButton v-else variant="ghost" size="sm" :busy="busy" @click="setActive(brand, true)">Restore</UiButton>
          </div>
        </td>
      </tr>
    </UiTable>
    <UiPagination :page="list.page" :total-pages="list.totalPages" :count="list.count" @change="list.setPage" />
    <BrandForm
      v-if="dialog"
      :key="dialog"
      :id="dialog === 'new' ? null : Number(dialog)"
      @close="close"
      @saved="saved"
    />
    <UiConfirm
      v-if="target"
      title="Deactivate brand"
      confirm-label="Deactivate"
      :busy="busy"
      :error="failure"
      @close="target = null"
      @confirm="setActive(target, false)"
    >
      Members will no longer see {{ target.name }}. Its data is kept and you can restore it.
    </UiConfirm>
  </div>
</template>
