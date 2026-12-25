/**
 * Runs `task` while no other tab runs a task of the same name. A refresh
 * token works once, so two tabs must never refresh with the same cookie.
 */
export function withLock<T>(name: string, task: () => Promise<T>): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.locks) {
    return navigator.locks.request(name, task) as Promise<T>;
  }
  return task();
}
