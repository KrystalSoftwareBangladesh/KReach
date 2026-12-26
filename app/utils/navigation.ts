import type { Component } from 'vue';
import { Building2, LayoutDashboard, Send, Users } from '@lucide/vue';

import type { Permission } from '~/composables/usePermissions';

export interface NavigationItem {
  label: string;
  to: string;
  icon: Component;
  needs?: Permission;
}

/** Add an entry only when its page exists. */
export const navigation: NavigationItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'Sender accounts', to: '/settings/sender-accounts', icon: Send, needs: 'senders.view' },
  { label: 'Members', to: '/settings/members', icon: Users, needs: 'members.manage' },
  { label: 'Brands', to: '/admin/brands', icon: Building2, needs: 'brands.manage' },
];
