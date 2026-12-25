import type { FetchOptions } from 'ofetch';

/** The one place network requests are made, so tests can replace it. */
export function http<T>(path: string, options: FetchOptions<'json'>): Promise<T> {
  return $fetch(path, options as object) as Promise<T>;
}
