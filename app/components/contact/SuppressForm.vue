<script setup lang="ts">
import type { SuppressionResult, Upload } from '~/types/contact';

const props = defineProps<{ brandId: number }>();
const emit = defineEmits<{ close: []; added: [] }>();

const service = useContactService(props.brandId);
const upload = shallowRef<Upload | null>(null);
const note = ref('');
const leadingZero = ref(false);
const result = ref<SuppressionResult | null>(null);
const fields = ref<Record<string, string>>({});
const message = ref('');
const busy = ref(false);

async function submit() {
  busy.value = true;
  message.value = '';
  fields.value = {};
  result.value = null;
  try {
    if (!upload.value) {
      fields.value = { file: 'Choose a file or enter an address.' };
      return;
    }
    result.value = await service.suppress(upload.value, { note: note.value, add_leading_zero: leadingZero.value });
    emit('added');
  } catch (error) {
    const found = formErrors(error, ['file', 'addresses', 'note']);
    fields.value = { ...found.fields, file: found.fields.file ?? found.fields.addresses ?? '' };
    message.value = found.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <UiDialog title="Add to do not message" :dirty="!!upload && !result" @close="emit('close')">
    <form class="flex flex-col gap-3" novalidate @submit.prevent="submit">
      <SourceInput
        paste-label="Numbers or email addresses, one per line"
        placeholder="01812345678"
        :error="fields.file"
        @change="(value) => { upload = value; result = null; }"
      />
      <UiCheckbox v-model="leadingZero" label="Add the leading 0 to numbers that lost it" />
      <UiInput v-model="note" label="Note (optional)" maxlength="200" :error="fields.note" />
      <p v-if="message" role="alert" class="text-destructive">{{ message }}</p>
      <div v-if="result" role="status" class="flex flex-col gap-2 rounded-lg border p-3">
        <p>Added: {{ result.added }} · Already listed: {{ result.existing }}</p>
        <RowErrors :errors="result.invalid" :total="result.invalid_count" />
      </div>
      <div class="flex justify-end gap-2">
        <UiButton variant="outline" @click="emit('close')">{{ result ? 'Done' : 'Cancel' }}</UiButton>
        <UiButton type="submit" :busy="busy">Add</UiButton>
      </div>
    </form>
  </UiDialog>
</template>
