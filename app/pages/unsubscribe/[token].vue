<script setup lang="ts">
/** Public: recipients have no account, so it never asks for sign-in. */
definePageMeta({ layout: false, public: true });

interface Unsubscribe {
  brand: string;
  address: string;
  unsubscribed: boolean;
}

const path = `public/unsubscribe/${encodeURIComponent(String(useRoute().params.token))}/`;
const baseURL = useRuntimeConfig().public.apiBase;

const info = ref<Unsubscribe | null>(null);
const failure = ref('');
const busy = ref(false);

/** Opening the link only reads; mail scanners open links too. */
async function call(method: 'GET' | 'POST') {
  busy.value = true;
  failure.value = '';
  try {
    info.value = await http<Unsubscribe>(path, { baseURL, method });
  } catch (error) {
    const problem = toApiError(error);
    failure.value = problem.status === 404 ? 'This link is not valid.' : problem.message;
  } finally {
    busy.value = false;
  }
}
void call('GET');
</script>

<template>
  <main class="flex min-h-screen items-center justify-center p-4">
    <div class="flex w-full max-w-sm flex-col gap-3 rounded-xl border bg-card p-6 text-center">
      <p v-if="failure" role="alert" class="text-destructive">{{ failure }}</p>
      <template v-if="info">
        <h1 class="text-xl font-semibold">{{ info.brand }}</h1>
        <p v-if="info.unsubscribed" role="status">
          {{ info.address }} will get no more emails from {{ info.brand }}.
        </p>
        <template v-else>
          <p>Stop emails from {{ info.brand }} to {{ info.address }}?</p>
          <UiButton :busy="busy" @click="call('POST')">Unsubscribe</UiButton>
        </template>
      </template>
      <p v-else-if="!failure" aria-busy="true" class="text-muted-foreground">Loading…</p>
    </div>
  </main>
</template>
