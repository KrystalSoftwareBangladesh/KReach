<script setup lang="ts">
import type { Brand, Channel } from '~/types/brand';
import type { AudienceCounts, Campaign } from '~/types/campaign';

const props = defineProps<{ brand: Brand; channel: Channel; id: number }>();

const service = useCampaignService(props.brand.id, props.channel);
const { can } = usePermissions();
const campaign = ref<Campaign | null>(null);
const audience = ref<AudienceCounts | null>(null);
const failure = ref('');
const notice = ref('');
const warning = ref('');
const when = ref('');
const busy = ref(false);
const editing = ref(false);
const testing = ref(false);
const confirming = ref<'now' | 'schedule' | 'cancel' | 'delete' | null>(null);

const editable = computed(() => ['draft', 'scheduled'].includes(campaign.value?.status ?? ''));
const running = computed(() => ['scheduled', 'sending'].includes(campaign.value?.status ?? ''));
/** Changing what is about to be sent is a sender's job. */
const canEdit = computed(() =>
  editable.value && can(campaign.value?.status === 'scheduled' ? 'send' : 'content.manage'));

async function load() {
  const result = await service.get(props.id);
  if (result.channel !== props.channel) throw new ApiError('No such campaign.', 404);
  campaign.value = result;
  audience.value = ['draft', 'scheduled'].includes(result.status) ? await service.audience(props.id) : null;
}
async function refresh() {
  try {
    await load();
    failure.value = '';
  } catch (error) {
    failure.value = toApiError(error).message;
  }
}
void refresh();
usePoll(load, () => running.value);

async function act() {
  const action = confirming.value!;
  busy.value = true;
  failure.value = '';
  notice.value = '';
  warning.value = '';
  try {
    if (action === 'delete') {
      await service.remove(props.id);
      return void (await navigateTo(`/${props.channel}/campaigns`));
    }
    if (action === 'cancel') {
      await service.cancel(props.id);
      notice.value = 'Campaign cancelled.';
    } else {
      const result = await service.send(props.id, action === 'schedule' ? when.value : null);
      warning.value = result.warning;
      notice.value = action === 'schedule' ? 'Campaign scheduled.' : 'Campaign will start in a few seconds.';
    }
    confirming.value = null;
    await refresh();
  } catch (error) {
    const problem = toApiError(error);
    failure.value = Object.values(problem.fieldErrors).join(' ') || problem.message;
  } finally {
    busy.value = false;
  }
}

async function saved() {
  editing.value = false;
  await refresh();
}

const CONFIRM = {
  now: { title: 'Send now', label: 'Send now' },
  schedule: { title: 'Schedule campaign', label: 'Schedule' },
  cancel: { title: 'Cancel campaign', label: 'Cancel campaign' },
  delete: { title: 'Delete draft', label: 'Delete' },
};
const COUNTS = ['total', 'waiting', 'queued', 'sending', 'sent', 'failed', 'skipped', 'cancelled'] as const;
</script>

<template>
  <div class="flex flex-col gap-4">
    <NuxtLink :to="`/${channel}/campaigns`" class="text-primary underline">All {{ CHANNEL_LABEL[channel] }} campaigns</NuxtLink>
    <p v-if="failure && !confirming" role="alert" class="text-destructive">{{ failure }}</p>
    <template v-if="campaign">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 class="text-xl font-semibold">{{ campaign.name }}</h1>
          <p class="text-sm">
            <MessageStatusBadge :status="campaign.status" />
            <span v-if="campaign.scheduled_at" class="ml-2 text-muted-foreground">
              {{ formatDate(campaign.scheduled_at, brand.timezone) }} ({{ brand.timezone }})
            </span>
          </p>
        </div>
        <div class="flex flex-wrap gap-2">
          <UiButton v-if="canEdit" variant="outline" @click="editing = true">Edit</UiButton>
          <UiButton v-if="can('send')" variant="outline" @click="testing = true">Send a test</UiButton>
          <UiButton v-if="campaign.status === 'draft' && can('content.manage')" variant="ghost" @click="confirming = 'delete'">Delete</UiButton>
          <UiButton v-if="running && can('send')" variant="destructive" @click="confirming = 'cancel'">Cancel campaign</UiButton>
        </div>
      </div>
      <p v-if="campaign.stalled" role="alert" class="rounded-lg border border-warning px-3 py-2">
        This campaign is not moving. Check that the worker and scheduler are running on the server.
      </p>
      <p v-if="notice" role="status" class="text-success">{{ notice }}</p>
      <p v-if="warning" role="alert" class="text-warning">{{ warning }}</p>

      <section v-if="audience" class="rounded-xl border bg-card p-4">
        <h2 class="font-semibold">Audience</h2>
        <p class="mt-1">
          <strong>{{ audience.sendable }}</strong> of {{ audience.total }} will be messaged.
          Skipped: {{ audience.no_address }} without an address, {{ audience.no_consent }} without permission,
          {{ audience.suppressed }} on do not message.
        </p>
        <div v-if="can('send')" class="mt-3 flex flex-wrap items-end gap-3">
          <UiButton @click="confirming = 'now'">Send now</UiButton>
          <UiInput v-model="when" :label="`Or at (${brand.timezone})`" type="datetime-local" />
          <UiButton variant="outline" :disabled="!when" @click="confirming = 'schedule'">Schedule</UiButton>
        </div>
      </section>

      <dl v-if="campaign.counts.total" class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div v-for="key in COUNTS" :key="key" class="rounded-xl border bg-card p-3">
          <dt class="text-xs text-muted-foreground">{{ key === 'total' ? 'Recipients' : STATUS_LABEL[key] }}</dt>
          <dd class="text-xl font-semibold tabular-nums">{{ campaign.counts[key] }}</dd>
        </div>
      </dl>
      <MessageTable
        v-if="campaign.counts.total"
        :brand="brand"
        :channel="channel"
        :campaign-id="campaign.id"
        :live="campaign.status === 'sending'"
      />
      <section v-else class="rounded-xl border bg-card p-4">
        <h2 class="mb-1 font-semibold">{{ campaign.subject || 'Message' }}</h2>
        <iframe v-if="channel === 'email'" sandbox="" title="Campaign message" :srcdoc="campaign.body" class="h-72 w-full rounded-lg border bg-white" />
        <p v-else class="whitespace-pre-wrap break-words">{{ campaign.body }}</p>
      </section>

      <CampaignForm v-if="editing" :brand="brand" :channel="channel" :campaign="campaign" @close="editing = false" @saved="saved" />
      <TestSendForm
        v-if="testing"
        :brand="brand"
        :channel="channel"
        :initial="{ subject: campaign.subject, body: campaign.body }"
        @close="testing = false"
        @sent="testing = false; notice = 'Test queued.'"
      />
      <UiConfirm
        v-if="confirming"
        :title="CONFIRM[confirming].title"
        :confirm-label="CONFIRM[confirming].label"
        :busy="busy"
        :error="failure"
        @close="confirming = null; failure = ''"
        @confirm="act"
      >
        <template v-if="confirming === 'now' || confirming === 'schedule'">
          {{ campaign.name }} will be sent to {{ audience?.sendable }} people from {{ brand.name }}. Sent messages
          cannot be taken back.
        </template>
        <template v-else-if="confirming === 'cancel'">Messages not yet sent will be stopped.</template>
        <template v-else>This draft will be removed.</template>
      </UiConfirm>
    </template>
    <p v-else-if="!failure" aria-busy="true" class="text-muted-foreground">Loading…</p>
  </div>
</template>
