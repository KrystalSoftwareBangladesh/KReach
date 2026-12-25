import type { Credentials, Session, User } from '~/types/auth';

/** The sign-in endpoints. Only these send and receive the refresh cookie. */
export const useAuthService = () => {
  const baseURL = useRuntimeConfig().public.apiBase;
  const post = <T>(path: string, body?: Credentials) =>
    http<T>(path, { baseURL, method: 'POST', body, credentials: 'include' });

  return {
    login: (credentials: Credentials) => post<Session>('auth/login/', credentials),
    refresh: () => post<{ access: string }>('auth/refresh/'),
    logout: () => post<void>('auth/logout/'),
    me: (access: string) =>
      http<User>('auth/me/', {
        baseURL,
        headers: { Authorization: `Bearer ${access}` },
      }),
  };
};
