<script setup lang="ts">
import type { Brand, Channel } from '~/types/brand';
import type { Content, Template } from '~/types/messaging';

const props = defineProps<{ brand: Brand; channel: Channel }>();

const service = useTemplateService(props.brand.id, props.channel);
const { can } = usePermissions();
const { dialog, open, close } = useDialogQuery();
const list = reactive(useList((page, signal) => service.list(page, signal)));
const manages = computed(() => can('content.manage'));

const form = reactive<{ name: string; content: Content }>({ name: '', content: { subject: '', body: '' } });
const before = ref('');
const loaded = ref<'new' | number | null>(null);
const errors = ref<Record<string, string>>({});
const formError = ref('');
const target = ref<Template | null>(null);
const failure = ref('');
const busy = ref(false);
const snapshot = () => JSON.stringify([form.name, form.content]);

watch(
  dialog,
  async (value) => {
    loaded.value = null;
    errors.value = {};
    formError.value = '';
    if (!value) return;
    let current: Template | null = null;
    if (value !== 'new') {
      try {
        current = await service.get(Number(value));
      } catch (error) {
        failure.value = toApiError(error).message;
        return void close();
      }
      if (dialog.value !== value) return;
    }
    form.name = current?.name ?? '';
    form.content = { subject: current?.subject ?? '', body: current?.body ?? '' };
    before.value = snapshot();
    loaded.value = current?.id ?? 'new';
  },
  { immediate: true },
);

async function save() {
  busy.value = true;
  errors.value = {};
  formError.value = '';
  try {
    const id = loaded.value === 'new' ? null : loaded.value;
    await service.save(id, { name: form.name, ...form.content });
    await close();
    await list.load();
  } catch (error) {
    const result = formErrors(error, ['name', 'subject', 'body']);
    errors.value = result.fields;
    formError.value = result.message;
  } finally {
    busy.value = false;
  }
}

async function remove(item: Template) {
  busy.value = true;
  failure.value = '';
  try {
    await service.remove(item.id);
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
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h1 class="text-xl font-semibold">{{ CHANNEL_LABEL[channel] }} templates of {{ brand.name }}</h1>
      <UiButton v-if="manages" @click="open('new')">New template</UiButton>
    </div>
    <p v-if="failure && !target" role="alert" class="text-destructive">{{ failure }}</p>
    <UiTable
      :columns="['Name', channel === 'email' ? 'Subject' : 'Message', ...(manages ? ['Actions'] : [])]"
      :status="list.status"
      :rows="list.items.length"
      :error="list.error"
      empty-text="No templates yet."
      @retry="list.load()"
    >
      <tr v-for="item in list.items" :key="item.id">
        <td class="px-4 py-2 font-medium">{{ item.name }}</td>
        <td class="max-w-md truncate px-4 py-2">{{ channel === 'email' ? item.subject : item.body }}</td>
        <td v-if="manages" class="px-4 py-2">
          <div class="flex gap-2">
            <UiButton variant="outline" size="sm" @click="open(item.id)">Edit</UiButton>
            <UiButton variant="ghost" size="sm" @click="target = item; failure = ''">Delete</UiButton>
          </div>
        </td>
      </tr>
    </UiTable>
    <UiPagination :page="list.page" :total-pages="list.totalPages" :count="list.count" @change="list.setPage" />

    <UiDialog
      v-if="loaded && manages"
      :key="loaded"
      :title="loaded === 'new' ? 'New template' : 'Edit template'"
      :dirty="snapshot() !== before"
      @close="close"
    >
      <form class="flex flex-col gap-3" novalidate @submit.prevent="save">
        <p v-if="formError" role="alert" class="text-destructive">{{ formError }}</p>
        <UiInput v-model="form.name" label="Name" maxlength="100" :error="errors.name" />
        <ContentFields v-model="form.content" :brand-id="brand.id" :channel="channel" :errors="errors" />
        <div class="flex justify-end">
          <UiButton type="submit" :busy="busy">Save template</UiButton>
        </div>
      </form>
    </UiDialog>
    <UiConfirm
      v-if="target"
      title="Delete template"
      confirm-label="Delete"
      :busy="busy"
      :error="failure"
      @close="target = null; failure = ''"
      @confirm="remove(target)"
    >
      Delete {{ target.name }}? Campaigns made from it are not changed.
    </UiConfirm>
  </div>
</template>
