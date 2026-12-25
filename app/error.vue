<script setup lang="ts">
import type { NuxtError } from '#app';

const props = defineProps<{ error: NuxtError }>();
const notFound = computed(() => props.error.status === 404);

// After any other failure, load the app afresh so the session is checked again.
function retry() {
  if (notFound.value) return clearError({ redirect: '/dashboard' });
  reloadNuxtApp({ force: true });
}
</script>

<template>
  <main class="flex min-h-screen items-center justify-center p-4">
    <UiEmptyState
      :title="notFound ? 'Page not found' : 'Something went wrong'"
      :description="notFound ? 'The address may be wrong or the page was moved.' : error.message || 'Please try again.'"
    >
      <UiButton @click="retry">{{ notFound ? 'Go to dashboard' : 'Try again' }}</UiButton>
    </UiEmptyState>
  </main>
</template>
