import { useBroadcastChannel } from '@vueuse/core';

/**
 * When one tab signs in or out, the others reload, so no tab keeps showing
 * an account that is no longer the signed-in one.
 */
export default defineNuxtPlugin(() => {
  const { data, post } = useBroadcastChannel<string, string>({ name: 'kreach-session' });
  watch(data, () => reloadNuxtApp({ force: true }));
  return { provide: { announceSessionChange: () => post(String(Date.now())) } };
});
