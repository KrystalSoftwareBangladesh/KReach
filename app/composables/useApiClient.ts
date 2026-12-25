import type { FetchOptions } from 'ofetch';

type Options = Omit<FetchOptions<'json'>, 'baseURL' | 'headers'> & {
  headers?: Record<string, string>;
};

/**
 * Calls the API as the signed-in user. A rejected access token is renewed
 * once and the request repeated. Failures are thrown as `ApiError`.
 */
export const useApiClient = () => {
  const auth = useAuthStore();
  const baseURL = useRuntimeConfig().public.apiBase;

  async function request<T>(path: string, options: Options = {}): Promise<T> {
    const send = (token: string | null) =>
      http<T>(path, {
        ...options,
        baseURL,
        headers: {
          ...options.headers,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

    const used = auth.access;
    try {
      return await send(used);
    } catch (error) {
      if (toApiError(error).status !== 401) throw toApiError(error);
    }

    // Another request may already have renewed the token.
    if (auth.access === used && !(await auth.refresh())) {
      await navigateTo({
        path: '/login',
        query: { redirect: useRouter().currentRoute.value.fullPath },
      });
      throw new ApiError('Your session has ended. Please sign in again.', 401);
    }
    try {
      return await send(auth.access);
    } catch (error) {
      throw toApiError(error);
    }
  }

  return { request };
};
