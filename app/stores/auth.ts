import type { Credentials, User } from '~/types/auth';

const LOCK = 'kreach-session';

export const useAuthStore = defineStore('auth', () => {
  const service = useAuthService();
  // Memory only: never written to storage or a script-readable cookie.
  const access = ref<string | null>(null);
  const user = ref<User | null>(null);
  const restored = ref(false);
  let refreshing: Promise<boolean> | null = null;

  const isSignedIn = computed(() => !!user.value);

  function clear() {
    access.value = null;
    user.value = null;
  }

  async function renew(): Promise<boolean> {
    try {
      const token = (await service.refresh()).access;
      const current = await service.me(token);
      access.value = token;
      user.value = current;
      return true;
    } catch (error) {
      const failure = toApiError(error);
      // Only a refusal ends the session, not an outage.
      if (failure.status !== 401 && failure.status !== 403) throw failure;
      clear();
      return false;
    }
  }

  /** One refresh at a time, shared by every caller. */
  function refresh(): Promise<boolean> {
    refreshing ??= withLock(LOCK, renew).finally(() => {
      refreshing = null;
    });
    return refreshing;
  }

  /** Picks up an existing session once, when the app loads. */
  async function restore() {
    if (restored.value) return;
    await refresh();
    restored.value = true;
  }

  async function signIn(credentials: Credentials) {
    await withLock(LOCK, async () => {
      try {
        const session = await service.login(credentials);
        access.value = session.access;
        user.value = session.user;
        restored.value = true;
      } catch (error) {
        throw toApiError(error);
      }
    });
  }

  /** Fails, and stays signed in, if the server cannot revoke the session. */
  async function signOut() {
    await withLock(LOCK, async () => {
      try {
        await service.logout();
      } catch (error) {
        throw toApiError(error);
      }
      clear();
    });
  }

  return { access, user, isSignedIn, refresh, restore, signIn, signOut, clear };
});
