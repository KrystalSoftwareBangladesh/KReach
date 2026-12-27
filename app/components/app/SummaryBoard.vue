<script setup lang="ts">
import type { Brand, Channel } from '~/types/brand';
import type { Summary } from '~/types/summary';

const props = defineProps<{ brand: Brand }>();
const { request } = useApiClient();

const period = ref('7d');
const summary = ref<Summary | null>(null);
const failure = ref('');
let asked = 0;

async function load() {
  const mine = ++asked;
  const result = await request<Summary>(`brands/${props.brand.id}/summary/`, { query: { period: period.value } });
  if (mine === asked) summary.value = result;
}
async function refresh() {
  failure.value = '';
  try {
    await load();
  } catch (error) {
    failure.value = toApiError(error).message;
  }
}
watch(period, refresh, { immediate: true });
usePoll(load, () => true, 30000);

const channels: Channel[] = ['sms', 'email'];
const messages = (channel: Channel, status?: string) => ({
  path: `/${channel}/messages`,
  query: { status, period: period.value === 'all' ? undefined : period.value },
});
const percent = (value: number | null) => (value === null ? '—' : `${(value * 100).toFixed(1)}%`);
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-end justify-between gap-2">
      <h1 class="text-xl font-semibold">{{ brand.name }}</h1>
      <UiSelect v-model="period" label="Period" :options="PERIODS" />
    </div>
    <p v-if="failure" role="alert" class="text-destructive">
      {{ failure }} <button type="button" class="underline" @click="refresh">Retry</button>
    </p>
    <template v-if="summary">
      <p class="text-muted-foreground">
        <NuxtLink to="/contacts" class="text-primary underline">{{ summary.contacts }} contacts</NuxtLink> ·
        <NuxtLink to="/contacts/lists" class="text-primary underline">{{ summary.lists }} lists</NuxtLink>
      </p>
      <section v-for="channel in channels" :key="channel" class="rounded-xl border bg-card p-4">
        <h2 class="font-semibold">{{ CHANNEL_LABEL[channel] }}</h2>
        <p v-if="summary[channel].stalled" role="alert" class="mt-2 rounded-lg border border-warning px-3 py-2">
          <NuxtLink :to="`/${channel}/campaigns`" class="underline">
            {{ summary[channel].stalled }} campaign(s) not moving.
          </NuxtLink>
          Check the worker and scheduler on the server.
        </p>
        <dl class="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div v-for="status in (['sent', 'failed', 'skipped', 'queued'] as const)" :key="status">
            <dt class="text-xs text-muted-foreground">{{ STATUS_LABEL[status] }}</dt>
            <dd class="text-xl font-semibold tabular-nums">
              <NuxtLink :to="messages(channel, status)" class="text-primary">{{ summary[channel].messages[status] }}</NuxtLink>
            </dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Failure rate</dt>
            <dd class="text-xl font-semibold tabular-nums">{{ percent(summary[channel].failure_rate) }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Unsubscribed</dt>
            <dd class="text-xl font-semibold tabular-nums">{{ summary[channel].unsubscribed }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Do not message</dt>
            <dd class="text-xl font-semibold tabular-nums">{{ summary[channel].do_not_message }}</dd>
          </div>
          <div>
            <dt class="text-xs text-muted-foreground">Campaigns running</dt>
            <dd class="text-xl font-semibold tabular-nums">
              <NuxtLink :to="{ path: `/${channel}/campaigns`, query: { status: 'sending' } }" class="text-primary">
                {{ summary[channel].campaigns.sending }}
              </NuxtLink>
            </dd>
          </div>
        </dl>
      </section>
    </template>
    <p v-else-if="!failure" aria-busy="true" class="text-muted-foreground">Loading…</p>
  </div>
</template>
