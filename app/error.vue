<script setup lang="ts">
import type { NuxtError } from '#app';

const props = defineProps<{ error: NuxtError }>();
const notFound = computed(() => props.error.status === 404);
</script>

<template>
  <main class="flex min-h-screen items-center justify-center p-4">
    <UiEmptyState
      :title="notFound ? 'Page not found' : 'Something went wrong'"
      :description="notFound ? 'The address may be wrong or the page was moved.' : 'Please try again.'"
    >
      <UiButton @click="clearError({ redirect: '/dashboard' })">Go to dashboard</UiButton>
    </UiEmptyState>
  </main>
</template>
