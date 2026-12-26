export type Permission = 'brands.manage' | 'members.manage' | 'senders.view' | 'senders.manage';

/** What to show. The API decides what is allowed. */
export const usePermissions = () => {
  const auth = useAuthStore();
  const brands = useBrandStore();

  function can(permission: Permission): boolean {
    if (permission === 'brands.manage') return !!auth.user?.is_superuser;
    const role = brands.current?.role;
    if (!role) return false;
    return permission === 'senders.view' || role === 'admin';
  }

  return { can };
};
