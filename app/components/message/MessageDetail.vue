<script setup lang="ts">
import type { Brand, Channel } from '~/types/brand';
import type { MessageDetail } from '~/types/messaging';

const props = defineProps<{ brand: Brand; channel: Channel; id: number }>();
const emit = defineEmits<{ close: [] }>();

const service = useMessageService(props.brand.id, props.channel);
const { can } = usePermissions();
const message = ref<MessageDetail | null>(null);
const failure = ref('');
const report = ref('');
const busy = ref(false);

async function load() {
  try {
    message.value = await service.get(props.id);
  } catch (error) {
    failure.value = toApiError(error).message;
  }
}
void load();

async function check() {
  busy.value = true;
  failure.value = '';
  try {
    report.value = JSON.stringify((await service.delivery(props.id)).report, null, 2);
  } catch (error) {
    const problem = toApiError(error);
    failure.value = Object.values(problem.fieldErrors).join(' ') || problem.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <UiDialog title="Message" @close="emit('close')">
    <p v-if="failure" role="alert" class="mb-2 text-destructive">{{ failure }}</p>
    <div v-if="message" class="flex flex-col gap-2">
      <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt class="text-muted-foreground">To</dt>
        <dd class="break-all">{{ message.address || '—' }}</dd>
        <dt class="text-muted-foreground">Status</dt>
        <dd>
          <MessageStatusBadge :status="message.status" />
          <span v-if="message.skip_reason"> · {{ SKIP_LABEL[message.skip_reason] ?? message.skip_reason }}</span>
        </dd>
        <dt class="text-muted-foreground">Sender</dt>
        <dd>{{ message.sender_name }}</dd>
        <dt class="text-muted-foreground">Sent</dt>
        <dd>{{ formatDate(message.sent_at, brand.timezone) }}</dd>
        <template v-if="message.error">
          <dt class="text-muted-foreground">Error</dt>
          <dd class="text-destructive">{{ message.error }}</dd>
        </template>
      </dl>
      <p v-if="message.subject" class="font-medium">{{ message.subject }}</p>
      <iframe v-if="channel === 'email'" sandbox="" title="Message" :srcdoc="message.body" class="h-72 w-full rounded-lg border bg-white" />
      <p v-else class="whitespace-pre-wrap break-words rounded-lg border px-3 py-2">{{ message.body }}</p>
      <template v-if="channel === 'sms' && message.provider_message_id && can('send')">
        <div><UiButton variant="outline" size="sm" :busy="busy" @click="check">Check delivery</UiButton></div>
        <pre v-if="report" class="overflow-x-auto rounded-lg border p-2 text-xs">{{ report }}</pre>
      </template>
    </div>
    <p v-else-if="!failure" aria-busy="true" class="text-muted-foreground">Loading…</p>
  </UiDialog>
</template>
