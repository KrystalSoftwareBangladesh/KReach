/** Only paths inside this app; anything else goes to the dashboard. */
export function safeRedirect(target: unknown): string {
  const fallback = '/dashboard';
  if (typeof target !== 'string') return fallback;
  if (!target.startsWith('/') || target.startsWith('//')) return fallback;
  if (/[\\\u0000-\u001f]/.test(target) || target.startsWith('/login')) return fallback;
  return target;
}
