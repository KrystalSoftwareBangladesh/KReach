<script setup lang="ts">
import { LogOut } from '@lucide/vue';

const auth = useAuthStore();
const { $announceSessionChange } = useNuxtApp();
const busy = ref(false);
const message = ref('');

async function signOut() {
  busy.value = true;
  message.value = '';
  try {
    await auth.signOut();
    $announceSessionChange();
    await navigateTo('/login');
  } catch {
    message.value = 'Sign-out failed. You are still signed in.';
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div v-if="auth.user" class="flex min-w-0 items-center gap-2">
    <p v-if="message" role="alert" class="text-xs font-medium text-destructive">{{ message }}</p>
    <span class="hidden truncate text-sm font-medium sm:block">{{ auth.user.name || auth.user.email }}</span>
    <UiButton variant="outline" size="sm" :busy="busy" @click="signOut">
      <LogOut class="h-4 w-4" aria-hidden="true" />
      Sign out
    </UiButton>
  </div>
</template>
