<script setup lang="ts">
definePageMeta({ layout: false, public: true });

const auth = useAuthStore();
const route = useRoute();
const { $announceSessionChange } = useNuxtApp();

const form = reactive({ email: '', password: '' });
const fieldErrors = ref<Record<string, string>>({});
const message = ref('');
const busy = ref(false);

async function submit() {
  busy.value = true;
  message.value = '';
  fieldErrors.value = {};
  try {
    await auth.signIn({ ...form });
    $announceSessionChange();
    await navigateTo(safeRedirect(route.query.redirect));
  } catch (error) {
    const failure = toApiError(error);
    fieldErrors.value = failure.fieldErrors;
    if (!Object.keys(failure.fieldErrors).length) message.value = failure.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <main class="flex min-h-screen items-center justify-center p-4">
    <form class="flex w-full max-w-sm flex-col gap-4 rounded-xl border bg-card p-6" novalidate @submit.prevent="submit">
      <h1 class="text-xl font-semibold">Sign in to KReach</h1>
      <p v-if="message" role="alert" class="rounded-lg border border-destructive px-3 py-2 text-sm text-destructive">
        {{ message }}
      </p>
      <UiInput v-model="form.email" label="Email" type="email" autocomplete="username" required autofocus :error="fieldErrors.email" />
      <UiInput v-model="form.password" label="Password" type="password" autocomplete="current-password" required :error="fieldErrors.password" />
      <UiButton type="submit" :busy="busy">Sign in</UiButton>
    </form>
  </main>
</template>
