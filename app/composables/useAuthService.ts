import type { Credentials, Session, User } from '~/types/auth';

// These calls hold a lock all tabs share, so none may hang for ever.
export const AUTH_TIMEOUT_MS = 15_000;

/** The sign-in endpoints. Only these send and receive the refresh cookie. */
export const useAuthService = () => {
  const baseURL = useRuntimeConfig().public.apiBase;
  const post = <T>(path: string, body?: Credentials) =>
    http<T>(path, {
      baseURL, method: 'POST', body, credentials: 'include',
      timeout: AUTH_TIMEOUT_MS, retry: 0,
    });

  return {
    login: (credentials: Credentials) => post<Session>('auth/login/', credentials),
    refresh: () => post<{ access: string }>('auth/refresh/'),
    logout: () => post<void>('auth/logout/'),
    me: (access: string) =>
      http<User>('auth/me/', {
        baseURL,
        headers: { Authorization: `Bearer ${access}` },
        timeout: AUTH_TIMEOUT_MS,
        retry: 0,
      }),
  };
};
