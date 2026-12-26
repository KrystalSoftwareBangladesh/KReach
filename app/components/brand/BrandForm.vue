<script setup lang="ts">
import type { Brand, BrandInput } from '~/types/brand';

/** `id` is null for a new brand. */
const props = defineProps<{ id: number | null }>();
const emit = defineEmits<{ close: []; saved: [] }>();

const service = useBrandService();
const form = reactive<BrandInput>({ name: '', timezone: 'Asia/Dhaka', country: 'BD', accent_color: '' });
const original = ref(JSON.stringify(form));
const status = ref<'loading' | 'ready' | 'failed'>(props.id ? 'loading' : 'ready');
const fields = ref<Record<string, string>>({});
const message = ref('');
const busy = ref(false);
const zones = Intl.supportedValuesOf('timeZone');
const listId = useId();

onMounted(async () => {
  if (!props.id) return;
  try {
    const { name, timezone, country, accent_color }: Brand = await service.get(props.id);
    Object.assign(form, { name, timezone, country, accent_color });
    original.value = JSON.stringify(form);
    status.value = 'ready';
  } catch (error) {
    message.value = toApiError(error).message;
    status.value = 'failed';
  }
});

async function submit() {
  busy.value = true;
  message.value = '';
  fields.value = {};
  try {
    await (props.id ? service.update(props.id, { ...form }) : service.create({ ...form }));
    emit('saved');
  } catch (error) {
    ({ fields: fields.value, message: message.value } = formErrors(error, Object.keys(form)));
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <UiDialog
    :title="id ? 'Edit brand' : 'New brand'"
    :dirty="JSON.stringify(form) !== original"
    @close="emit('close')"
  >
    <p v-if="message" role="alert" class="mb-3 text-destructive">{{ message }}</p>
    <p v-if="status === 'loading'" aria-busy="true">Loading…</p>
    <form v-else-if="status === 'ready'" class="flex flex-col gap-3" novalidate @submit.prevent="submit">
      <UiInput v-model="form.name" label="Name" maxlength="100" :error="fields.name" />
      <UiInput v-model="form.timezone" label="Time zone" :list="listId" :error="fields.timezone" />
      <datalist :id="listId">
        <option v-for="zone in zones" :key="zone" :value="zone" />
      </datalist>
      <UiInput v-model="form.country" label="Country code, for local phone numbers" maxlength="2" :error="fields.country" />
      <UiInput v-model="form.accent_color" label="Accent colour (optional, like #1A6FD1)" maxlength="7" :error="fields.accent_color" />
      <div class="flex justify-end">
        <UiButton type="submit" :busy="busy">Save brand</UiButton>
      </div>
    </form>
  </UiDialog>
</template>
