<script setup lang="ts">
import type { Channel, Provider, SenderAccount } from '~/types/brand';

/** `id` is null for a new sender account. */
const props = defineProps<{ brandId: number; id: number | null }>();
const emit = defineEmits<{ close: []; saved: [] }>();

const channels = [
  { value: 'sms', label: 'SMS' },
  { value: 'email', label: 'Email' },
];
const service = useSenderService(props.brandId);
const providers = ref<Provider[]>([]);
const account = ref<SenderAccount | null>(null);
const form = reactive({
  name: '',
  channel: 'sms',
  provider: 'console',
  rate_limit_per_minute: '60',
  config: {} as Record<string, string>,
  credentials: {} as Record<string, string>,
});
const original = ref('');
const status = ref<'loading' | 'ready' | 'failed'>('loading');
const fields = ref<Record<string, string>>({});
const message = ref('');
const busy = ref(false);

const provider = computed(() =>
  providers.value.find((item) => item.channel === form.channel && item.key === form.provider),
);
const providerOptions = computed(() =>
  providers.value
    .filter((item) => item.channel === form.channel)
    .map((item) => ({ value: item.key, label: item.label })),
);
/** A changed server or username needs the password typed again. */
const rebound = computed(
  () =>
    !!account.value &&
    !!provider.value?.config.some(
      (field) =>
        field.binds_secrets && (form.config[field.name] ?? '') !== String(account.value?.config?.[field.name] ?? ''),
    ),
);

function resetProviderFields() {
  form.config = Object.fromEntries(
    (provider.value?.config ?? []).map((field) => [field.name, field.choices[0] ?? '']),
  );
  form.credentials = {};
}

function changeChannel(channel: string) {
  form.channel = channel as Channel;
  form.provider = 'console';
  resetProviderFields();
}

function changeProvider(key: string) {
  form.provider = key;
  resetProviderFields();
}

const secretHint = (name: string) => {
  if (!account.value?.saved_credentials?.includes(name)) return '';
  return rebound.value ? 'Enter it again, because the server or username changed.' : 'Saved. Leave empty to keep it.';
};

onMounted(async () => {
  try {
    // Both must load: saving from a half-filled form would erase settings.
    const [list, existing] = await Promise.all([
      service.providers(),
      props.id ? service.get(props.id) : Promise.resolve(null),
    ]);
    providers.value = list;
    if (existing) {
      account.value = existing;
      form.name = existing.name;
      form.channel = existing.channel;
      form.provider = existing.provider;
      form.rate_limit_per_minute = String(existing.rate_limit_per_minute);
      form.config = Object.fromEntries(
        (provider.value?.config ?? []).map((field) => [field.name, String(existing.config?.[field.name] ?? '')]),
      );
    } else {
      resetProviderFields();
    }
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
  const body = {
    name: form.name,
    config: { ...form.config },
    credentials: Object.fromEntries(Object.entries(form.credentials).filter(([, value]) => value)),
    rate_limit_per_minute: form.rate_limit_per_minute,
  };
  try {
    if (props.id) await service.update(props.id, body);
    else await service.create({ ...body, channel: form.channel as Channel, provider: form.provider });
    emit('saved');
  } catch (error) {
    ({ fields: fields.value, message: message.value } = formErrors(error, [
      'name',
      'provider',
      'rate_limit_per_minute',
      ...(provider.value?.config.map((field) => `config.${field.name}`) ?? []),
      ...(provider.value?.secrets.map((field) => `credentials.${field.name}`) ?? []),
    ]));
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <UiDialog
    :title="id ? 'Edit sender account' : 'New sender account'"
    :dirty="status === 'ready' && JSON.stringify(form) !== original"
    @close="emit('close')"
  >
    <p v-if="message" role="alert" class="mb-3 text-destructive">{{ message }}</p>
    <p v-if="status === 'loading'" aria-busy="true">Loading…</p>
    <form v-else-if="status === 'ready'" class="flex flex-col gap-3" novalidate autocomplete="off" @submit.prevent="submit">
      <UiInput v-model="form.name" label="Name" maxlength="100" :error="fields.name" />
      <template v-if="!id">
        <UiSelect label="Channel" :options="channels" :model-value="form.channel" @update:model-value="changeChannel" />
        <UiSelect
          label="Provider"
          :options="providerOptions"
          :model-value="form.provider"
          :error="fields.provider"
          @update:model-value="changeProvider"
        />
      </template>
      <p v-else class="text-muted-foreground">{{ form.channel === 'sms' ? 'SMS' : 'Email' }} · {{ provider?.label }}</p>

      <template v-for="field in provider?.config" :key="`${form.provider}-${field.name}`">
        <UiSelect
          v-if="field.type === 'choice'"
          v-model="form.config[field.name]!"
          :label="field.label"
          :options="field.choices.map((choice) => ({ value: choice, label: choice }))"
          :error="fields[`config.${field.name}`]"
        />
        <UiInput
          v-else
          v-model="form.config[field.name]!"
          :label="field.required ? field.label : `${field.label} (optional)`"
          :inputmode="field.type === 'integer' ? 'numeric' : undefined"
          autocomplete="off"
          :error="fields[`config.${field.name}`]"
        />
      </template>
      <div v-for="field in provider?.secrets" :key="`${form.provider}-${field.name}`">
        <UiInput
          v-model="form.credentials[field.name]!"
          :label="field.label"
          type="password"
          autocomplete="new-password"
          :error="fields[`credentials.${field.name}`]"
        />
        <p v-if="secretHint(field.name) && !fields[`credentials.${field.name}`]" class="mt-1 text-xs text-muted-foreground">{{ secretHint(field.name) }}</p>
      </div>
      <UiInput
        v-model="form.rate_limit_per_minute"
        label="Messages per minute"
        inputmode="numeric"
        :error="fields.rate_limit_per_minute"
      />
      <div class="flex justify-end">
        <UiButton type="submit" :busy="busy">Save sender</UiButton>
      </div>
    </form>
  </UiDialog>
</template>
