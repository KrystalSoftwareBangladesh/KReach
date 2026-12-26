<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core';

import type { Brand } from '~/types/brand';
import type { Contact, ContactList } from '~/types/contact';

const props = defineProps<{ brand: Brand }>();

const service = useContactService(props.brand.id);
const { can } = usePermissions();
const { dialog, open, close } = useDialogQuery();
const list = reactive(useList((page, signal, query) => service.list(page, query, signal), ['search', 'list']));
const manages = computed(() => can('contacts.manage'));

const lists = ref<ContactList[]>([]);
const listsFailed = ref(false);
const selected = ref<number[]>([]);
const addTo = ref('');
const notice = ref('');
const failure = ref('');
const busy = ref(false);
const target = ref<{ action: 'delete' | 'suppress'; contact: Contact } | null>(null);

async function loadLists() {
  listsFailed.value = false;
  try {
    lists.value = await service.allLists();
    addTo.value = String(lists.value[0]?.id ?? '');
  } catch {
    listsFailed.value = true;
  }
}
void loadLists();

const listNames = (contact: Contact) =>
  lists.value.filter((item) => contact.lists.includes(item.id)).map((item) => item.name).join(', ');
const listOptions = computed(() => lists.value.map((item) => ({ value: String(item.id), label: item.name })));
const filterList = computed(() => lists.value.find((item) => String(item.id) === list.query.list));

// A selection never outlives the rows it was made on.
watch(() => list.items, () => (selected.value = []));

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

function toggle(id: number, on: boolean) {
  selected.value = on ? [...selected.value, id] : selected.value.filter((item) => item !== id);
}

async function run(task: () => Promise<string>) {
  busy.value = true;
  failure.value = '';
  notice.value = '';
  try {
    notice.value = await task();
    target.value = null;
    await Promise.all([list.load(), loadLists()]);
  } catch (error) {
    failure.value = toApiError(error).message;
  } finally {
    busy.value = false;
  }
}

const changeList = (id: number, action: 'add' | 'remove') =>
  run(async () => {
    await service.changeList(id, action, selected.value);
    return action === 'add' ? 'Added to the list.' : 'Removed from the list.';
  });

const confirmTarget = () =>
  run(async () => {
    const { action, contact } = target.value!;
    if (action === 'delete') {
      await service.remove(contact.id);
      return 'Contact deleted.';
    }
    const addresses = [contact.phone, contact.email].filter(Boolean).join('\n');
    const result = await service.suppress({ text: addresses }, { note: '', add_leading_zero: false });
    if (result.invalid_count) throw new ApiError(`Not added: ${result.invalid[0]?.message}`, 400);
    return 'Added to do not message.';
  });

async function saved() {
  await close();
  await list.load();
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h1 class="text-xl font-semibold">Contacts of {{ brand.name }}</h1>
      <div v-if="manages" class="flex gap-2">
        <NuxtLink to="/contacts/import" class="inline-flex h-9 items-center rounded-lg border border-input bg-card px-4 font-medium hover:bg-muted">
          Import
        </NuxtLink>
        <UiButton @click="open('new')">New contact</UiButton>
      </div>
    </div>

    <div class="flex flex-wrap items-end gap-3 rounded-xl border bg-card px-3.5 py-2.5">
      <UiInput v-model="search" label="Search name, phone or email" type="search" class="w-64 max-w-full" />
      <UiSelect
        label="List"
        :options="[{ value: '', label: 'All contacts' }, ...listOptions]"
        :model-value="list.query.list ?? ''"
        @update:model-value="(value: string) => list.setFilter('list', value)"
      />
      <p v-if="listsFailed" role="alert" class="text-xs text-destructive">
        Lists could not be loaded. <button type="button" class="underline" @click="loadLists">Retry</button>
      </p>
    </div>

    <div v-if="manages && selected.length" class="flex flex-wrap items-end gap-2 rounded-xl border bg-card px-3.5 py-2.5">
      <p class="self-center font-medium">{{ selected.length }} selected</p>
      <template v-if="listOptions.length">
        <UiSelect v-model="addTo" label="List to add to" hide-label :options="listOptions" />
        <UiButton size="sm" :busy="busy" @click="changeList(Number(addTo), 'add')">Add to list</UiButton>
      </template>
      <NuxtLink v-else to="/contacts/lists" class="self-center text-primary underline">Create a list first</NuxtLink>
      <UiButton v-if="filterList" size="sm" variant="outline" :busy="busy" @click="changeList(filterList.id, 'remove')">
        Remove from {{ filterList.name }}
      </UiButton>
    </div>

    <p v-if="notice" role="status" class="text-success">{{ notice }}</p>
    <p v-if="failure && !target" role="alert" class="text-destructive">{{ failure }}</p>

    <UiTable
      :columns="[...(manages ? ['Select'] : []), 'Name', 'Phone', 'Email', 'SMS status', 'Email status', ...(manages ? ['Actions'] : [])]"
      :status="list.status"
      :rows="list.items.length"
      :error="list.error"
      :empty-text="list.query.search || list.query.list ? 'No contacts match.' : 'No contacts yet. Add one or import a file.'"
      @retry="list.load()"
    >
      <tr v-for="contact in list.items" :key="contact.id">
        <td v-if="manages" class="px-4 py-2">
          <UiCheckbox
            :label="`Select ${contact.name || contact.phone || contact.email}`"
            hide-label
            :model-value="selected.includes(contact.id)"
            @update:model-value="(on: boolean) => toggle(contact.id, on)"
          />
        </td>
        <td class="px-4 py-2">
          <p class="font-medium">{{ contact.name || '—' }}</p>
          <p v-if="listNames(contact)" class="text-xs text-muted-foreground">{{ listNames(contact) }}</p>
        </td>
        <td class="whitespace-nowrap px-4 py-2 tabular-nums">{{ contact.phone || '—' }}</td>
        <td class="px-4 py-2">{{ contact.email || '—' }}</td>
        <td class="px-4 py-2"><ContactStatusBadge :status="contact.sms_status" /></td>
        <td class="px-4 py-2"><ContactStatusBadge :status="contact.email_status" /></td>
        <td v-if="manages" class="px-4 py-2">
          <div class="flex gap-2">
            <UiButton variant="outline" size="sm" @click="open(contact.id)">Edit</UiButton>
            <UiButton variant="ghost" size="sm" @click="target = { action: 'suppress', contact }; failure = ''">Do not message</UiButton>
            <UiButton variant="ghost" size="sm" @click="target = { action: 'delete', contact }; failure = ''">Delete</UiButton>
          </div>
        </td>
      </tr>
    </UiTable>
    <UiPagination :page="list.page" :total-pages="list.totalPages" :count="list.count" @change="list.setPage" />

    <ContactForm
      v-if="dialog && manages"
      :key="dialog"
      :brand-id="brand.id"
      :id="dialog === 'new' ? null : Number(dialog)"
      @close="close"
      @saved="saved"
    />
    <UiConfirm
      v-if="target"
      :title="target.action === 'delete' ? 'Delete contact' : 'Do not message'"
      :confirm-label="target.action === 'delete' ? 'Delete' : 'Do not message'"
      :busy="busy"
      :error="failure"
      @close="target = null; failure = ''"
      @confirm="confirmTarget"
    >
      <template v-if="target.action === 'delete'">
        Delete {{ target.contact.name || target.contact.phone || target.contact.email }}? Do-not-message entries stay.
      </template>
      <template v-else>
        {{ brand.name }} will not message {{ [target.contact.phone, target.contact.email].filter(Boolean).join(' or ') }}.
        Only an admin can undo this.
      </template>
    </UiConfirm>
  </div>
</template>
