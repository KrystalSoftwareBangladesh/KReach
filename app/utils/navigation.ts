import type { Component } from 'vue';
import { Ban, Building2, Contact, Inbox, LayoutDashboard, List, Mail, MailCheck, Megaphone, MessageSquare, MessagesSquare, Send, Users } from '@lucide/vue';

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
  { label: 'Contacts', to: '/contacts', icon: Contact, needs: 'contacts.view' },
  { label: 'Lists', to: '/contacts/lists', icon: List, needs: 'contacts.view' },
  { label: 'Do not message', to: '/do-not-message', icon: Ban, needs: 'contacts.view' },
  { label: 'SMS templates', to: '/sms/templates', icon: MessageSquare, needs: 'contacts.view' },
  { label: 'SMS campaigns', to: '/sms/campaigns', icon: Megaphone, needs: 'contacts.view' },
  { label: 'Email campaigns', to: '/email/campaigns', icon: MailCheck, needs: 'contacts.view' },
  { label: 'SMS messages', to: '/sms/messages', icon: MessagesSquare, needs: 'contacts.view' },
  { label: 'Email messages', to: '/email/messages', icon: Inbox, needs: 'contacts.view' },
  { label: 'Email templates', to: '/email/templates', icon: Mail, needs: 'contacts.view' },
  { label: 'Sender accounts', to: '/settings/sender-accounts', icon: Send, needs: 'senders.view' },
  { label: 'Members', to: '/settings/members', icon: Users, needs: 'members.manage' },
  { label: 'Brands', to: '/admin/brands', icon: Building2, needs: 'brands.manage' },
];
