<script setup lang="ts">
import type { Brand, Channel } from '~/types/brand';
import type { ContactList, ImportResult, Upload } from '~/types/contact';

const props = defineProps<{ brand: Brand }>();

const service = useContactService(props.brand.id);
const upload = shallowRef<Upload | null>(null);
const options = reactive({ sms: false, email: false, source: '', confirmed: false, list: '', leadingZero: false });
const lists = ref<ContactList[]>([]);
const result = ref<ImportResult | null>(null);
const fields = ref<Record<string, string>>({});
const message = ref('');
const busy = ref(false);
/** Bumped by every change, so a late preview of old input is ignored. */
let version = 0;

service.allLists().then(
  (all) => (lists.value = all),
  () => (message.value = 'Lists could not be loaded; you can still import without one.'),
);

watch([upload, options], () => {
  version++;
  result.value = null;
}, { deep: true, flush: 'sync' });

async function send(commit: boolean) {
  const mine = version;
  const channels: Channel[] = [...(options.sms ? ['sms' as const] : []), ...(options.email ? ['email' as const] : [])];
  busy.value = true;
  message.value = '';
  fields.value = {};
  try {
    if (!upload.value) {
      fields.value = { file: 'Choose a file or paste some text.' };
      return;
    }
    const answer = await service.import(upload.value, {
      channels,
      source: options.source,
      confirmed: options.confirmed,
      list_id: options.list ? Number(options.list) : undefined,
      add_leading_zero: options.leadingZero,
      commit,
    });
    if (mine === version) result.value = answer;
  } catch (error) {
    ({ fields: fields.value, message: message.value } = formErrors(error, [
      'file', 'channels', 'source', 'confirmed', 'list_id',
    ]));
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="flex max-w-2xl flex-col gap-4">
    <h1 class="text-xl font-semibold">Import contacts into {{ brand.name }}</h1>
    <form class="flex flex-col gap-4 rounded-xl border bg-card p-4" novalidate @submit.prevent="send(false)">
      <SourceInput
        paste-label="One person per line"
        placeholder="Rina, 01812345678, rina@example.test"
        :error="fields.file"
        @change="(value) => (upload = value)"
      />
      <p class="text-xs text-muted-foreground">Columns named name, phone and email are read. Nothing already saved is overwritten.</p>
      <UiCheckbox v-model="options.leadingZero" label="Add the leading 0 to numbers that lost it (spreadsheets often remove it)" />
      <UiSelect
        v-model="options.list"
        label="Add them to a list (optional)"
        :options="[{ value: '', label: 'No list' }, ...lists.map((item) => ({ value: String(item.id), label: item.name }))]"
        :error="fields.list_id"
      />
      <fieldset class="flex flex-col gap-2 rounded-lg border p-3">
        <legend class="px-1 text-xs font-medium">Permission</legend>
        <UiCheckbox v-model="options.sms" label="They agreed to receive SMS" />
        <UiCheckbox v-model="options.email" label="They agreed to receive email" />
        <p v-if="fields.channels" role="alert" class="text-xs font-medium text-destructive">{{ fields.channels }}</p>
        <UiInput v-model="options.source" label="Where did they agree? For example: shop counter" maxlength="200" :error="fields.source" />
        <UiCheckbox v-model="options.confirmed" label="I confirm these people agreed to be messaged" :error="fields.confirmed" />
      </fieldset>
      <p v-if="message" role="alert" class="text-destructive">{{ message }}</p>
      <div class="flex justify-end">
        <UiButton type="submit" variant="outline" :busy="busy">Preview</UiButton>
      </div>
    </form>

    <section v-if="result" class="flex flex-col gap-3 rounded-xl border bg-card p-4" aria-live="polite">
      <h2 class="text-base font-semibold">{{ result.committed ? 'Import finished' : 'Preview: nothing is saved yet' }}</h2>
      <ul class="text-sm tabular-nums">
        <li>New contacts: {{ result.created }}</li>
        <li>Updated: {{ result.updated }}</li>
        <li>Already up to date: {{ result.unchanged }}</li>
        <li>On do not message (will not be messaged): {{ result.suppressed }}</li>
        <li v-if="result.leading_zero_added">Leading 0 added: {{ result.leading_zero_added }}</li>
      </ul>
      <RowErrors :errors="result.errors" :total="result.error_count" />
      <div class="flex justify-end gap-2">
        <NuxtLink v-if="result.committed" to="/contacts" class="font-medium text-primary underline">See contacts</NuxtLink>
        <UiButton v-else :busy="busy" :disabled="!(result.created + result.updated + result.unchanged)" @click="send(true)">
          Import
        </UiButton>
      </div>
    </section>
  </div>
</template>
