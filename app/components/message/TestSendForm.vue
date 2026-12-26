<script setup lang="ts">
import type { Brand, Channel } from '~/types/brand';
import type { Content } from '~/types/messaging';

const props = defineProps<{ brand: Brand; channel: Channel; initial?: Content }>();
const emit = defineEmits<{ close: []; sent: [] }>();

const service = useMessageService(props.brand.id, props.channel);
const { options, failed } = useSenders(props.brand.id, props.channel);

const sender = ref('');
const to = ref('');
const masked = ref(true);
const content = ref<Content>({ ...(props.initial ?? { subject: '', body: '' }) });
const errors = ref<Record<string, string>>({});
const message = ref('');
const busy = ref(false);
watch(options, (value) => (sender.value ||= value[0]?.value ?? ''));

async function submit() {
  busy.value = true;
  errors.value = {};
  message.value = '';
  try {
    await service.test({ sender_id: Number(sender.value), to: to.value, masked: masked.value, ...content.value });
    emit('sent');
  } catch (error) {
    const result = formErrors(error, ['sender_id', 'to', 'masked', 'subject', 'body']);
    errors.value = result.fields;
    message.value = result.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <UiDialog title="Send a test" :dirty="!!to || content.body !== (initial?.body ?? '')" @close="emit('close')">
    <form class="flex flex-col gap-3" novalidate @submit.prevent="submit">
      <p v-if="failed" role="alert" class="text-destructive">Senders could not be loaded.</p>
      <p v-else-if="!options.length" class="text-muted-foreground">Add a sender account first.</p>
      <p v-if="message" role="alert" class="text-destructive">{{ message }}</p>
      <UiSelect v-model="sender" label="Send with" :options="options" :error="errors.sender_id" />
      <UiInput
        v-model="to"
        :label="channel === 'sms' ? 'Phone number' : 'Email address'"
        :type="channel === 'sms' ? 'tel' : 'email'"
        :error="errors.to"
      />
      <UiCheckbox v-if="channel === 'sms'" v-model="masked" label="Show the sender name (masked)" :error="errors.masked" />
      <ContentFields v-model="content" :brand-id="brand.id" :channel="channel" :errors="errors" />
      <p class="text-xs text-muted-foreground">A real sender sends a real message.</p>
      <div class="flex justify-end">
        <UiButton type="submit" :busy="busy" :disabled="!options.length">Send test</UiButton>
      </div>
    </form>
  </UiDialog>
</template>
