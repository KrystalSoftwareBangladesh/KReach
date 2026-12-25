import type { Component } from 'vue';
import { LayoutDashboard } from '@lucide/vue';

export interface NavigationItem {
  label: string;
  to: string;
  icon: Component;
}

/** Add an entry only when its page exists. */
export const navigation: NavigationItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
];
