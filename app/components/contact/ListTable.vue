<script setup lang="ts">
import type { Brand } from '~/types/brand';
import type { ContactList } from '~/types/contact';

const props = defineProps<{ brand: Brand }>();

const service = useContactService(props.brand.id);
const { can } = usePermissions();
const { dialog, open, close } = useDialogQuery();
const list = reactive(useList((page, signal) => service.listPage(page, signal)));
const manages = computed(() => can('contacts.manage'));

const name = ref('');
const before = ref('');
const formError = ref('');
const target = ref<ContactList | null>(null);
const failure = ref('');
const busy = ref(false);

watch(
  [dialog, () => list.items],
  () => {
    const current = list.items.find((item) => String(item.id) === dialog.value);
    name.value = before.value = current?.name ?? '';
    formError.value = '';
  },
  { immediate: true },
);
/** Null for a new list; nothing to edit until the row is on screen. */
const editing = computed(() => {
  if (dialog.value === 'new') return { id: null };
  return list.items.find((item) => String(item.id) === dialog.value) ?? null;
});

async function save() {
  busy.value = true;
  formError.value = '';
  try {
    await service.saveList(editing.value!.id, name.value);
    await close();
    await list.load();
  } catch (error) {
    const { fields, message } = formErrors(error, ['name']);
    formError.value = fields.name ?? message;
  } finally {
    busy.value = false;
  }
}

async function remove(item: ContactList) {
  busy.value = true;
  failure.value = '';
  try {
    await service.removeList(item.id);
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
      <h1 class="text-xl font-semibold">Lists of {{ brand.name }}</h1>
      <UiButton v-if="manages" @click="open('new')">New list</UiButton>
    </div>
    <UiTable
      :columns="manages ? ['Name', 'Contacts', 'Actions'] : ['Name', 'Contacts']"
      :status="list.status"
      :rows="list.items.length"
      :error="list.error"
      empty-text="No lists yet."
      @retry="list.load()"
    >
      <tr v-for="item in list.items" :key="item.id">
        <td class="px-4 py-2 font-medium">
          <NuxtLink :to="{ path: '/contacts', query: { list: item.id } }" class="text-primary underline">{{ item.name }}</NuxtLink>
        </td>
        <td class="px-4 py-2 tabular-nums">{{ item.contact_count }}</td>
        <td v-if="manages" class="px-4 py-2">
          <div class="flex gap-2">
            <UiButton variant="outline" size="sm" @click="open(item.id)">Rename</UiButton>
            <UiButton variant="ghost" size="sm" @click="target = item; failure = ''">Delete</UiButton>
          </div>
        </td>
      </tr>
    </UiTable>
    <UiPagination :page="list.page" :total-pages="list.totalPages" :count="list.count" @change="list.setPage" />

    <UiDialog
      v-if="editing && manages"
      :title="editing.id ? 'Rename list' : 'New list'"
      :dirty="name !== before"
      @close="close"
    >
      <form class="flex flex-col gap-3" novalidate @submit.prevent="save">
        <UiInput v-model="name" label="Name" maxlength="100" :error="formError" />
        <div class="flex justify-end">
          <UiButton type="submit" :busy="busy">Save list</UiButton>
        </div>
      </form>
    </UiDialog>
    <UiConfirm
      v-if="target"
      title="Delete list"
      confirm-label="Delete"
      :busy="busy"
      :error="failure"
      @close="target = null"
      @confirm="remove(target)"
    >
      Delete {{ target.name }}? Its contacts are kept.
    </UiConfirm>
  </div>
</template>
