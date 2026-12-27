import type { Role } from '~/types/brand';

const RANK: Record<Role, number> = { viewer: 1, editor: 2, sender: 3, admin: 4 };

/** The lowest role for each thing inside a brand. */
const NEEDS = {
  'senders.view': 'viewer',
  'senders.manage': 'admin',
  'members.manage': 'admin',
  'contacts.view': 'viewer',
  'contacts.manage': 'editor',
  'suppressions.remove': 'admin',
  'content.manage': 'editor',
  send: 'sender',
} as const satisfies Record<string, Role>;

export type Permission = 'brands.manage' | keyof typeof NEEDS;

/** What to show. The API decides what is allowed. */
export const usePermissions = () => {
  const auth = useAuthStore();
  const brands = useBrandStore();

  function can(permission: Permission): boolean {
    if (permission === 'brands.manage') return !!auth.user?.is_superuser;
    const role = brands.current?.role;
    return !!role && RANK[role] >= RANK[NEEDS[permission]];
  }

  return { can };
};
