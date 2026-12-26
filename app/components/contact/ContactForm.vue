<script setup lang="ts">
import type { Channel } from '~/types/brand';

/** `id` is null for a new contact. */
const props = defineProps<{ brandId: number; id: number | null }>();
const emit = defineEmits<{ close: []; saved: [] }>();

const service = useContactService(props.brandId);
const form = reactive({ name: '', phone: '', email: '', sms: false, emailOk: false, source: '' });
const original = ref(JSON.stringify(form));
const status = ref<'loading' | 'ready' | 'failed'>(props.id ? 'loading' : 'ready');
const fields = ref<Record<string, string>>({});
const message = ref('');
const busy = ref(false);

onMounted(async () => {
  if (!props.id) return;
  try {
    const { name, phone, email } = await service.get(props.id);
    Object.assign(form, { name, phone, email });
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
  const channels: Channel[] = [...(form.sms ? ['sms' as const] : []), ...(form.emailOk ? ['email' as const] : [])];
  const body = {
    name: form.name,
    phone: form.phone,
    email: form.email,
    ...(channels.length ? { consent: { channels, source: form.source } } : {}),
  };
  try {
    await (props.id ? service.update(props.id, body) : service.create(body));
    emit('saved');
  } catch (error) {
    ({ fields: fields.value, message: message.value } = formErrors(error, ['name', 'phone', 'email', 'consent.source']));
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <UiDialog
    :title="id ? 'Edit contact' : 'New contact'"
    :dirty="status === 'ready' && JSON.stringify(form) !== original"
    @close="emit('close')"
  >
    <p v-if="message" role="alert" class="mb-3 text-destructive">{{ message }}</p>
    <p v-if="status === 'loading'" aria-busy="true">Loading…</p>
    <form v-else-if="status === 'ready'" class="flex flex-col gap-3" novalidate @submit.prevent="submit">
      <UiInput v-model="form.name" label="Name" maxlength="200" :error="fields.name" />
      <UiInput v-model="form.phone" label="Phone" inputmode="tel" :error="fields.phone" />
      <UiInput v-model="form.email" label="Email" type="email" autocomplete="off" :error="fields.email" />
      <fieldset class="flex flex-col gap-2 rounded-lg border p-3">
        <legend class="px-1 text-xs font-medium">This person agreed to receive</legend>
        <UiCheckbox v-model="form.sms" label="SMS" />
        <UiCheckbox v-model="form.emailOk" label="Email" />
        <UiInput
          v-if="form.sms || form.emailOk"
          v-model="form.source"
          label="Where did they agree? For example: shop counter"
          maxlength="200"
          :error="fields['consent.source']"
        />
        <p v-if="id" class="text-xs text-muted-foreground">
          Earlier permission stays. A changed number or email needs permission again.
        </p>
      </fieldset>
      <div class="flex justify-end">
        <UiButton type="submit" :busy="busy">Save contact</UiButton>
      </div>
    </form>
  </UiDialog>
</template>
