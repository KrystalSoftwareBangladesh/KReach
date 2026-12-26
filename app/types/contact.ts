import type { Channel } from '~/types/brand';

export type ContactStatus = 'ok' | 'no_consent' | 'suppressed' | 'no_address';

export interface Contact {
  id: number;
  name: string;
  phone: string;
  email: string;
  sms_status: ContactStatus;
  email_status: ContactStatus;
  lists: number[];
}

export interface ContactInput {
  name: string;
  phone: string;
  email: string;
  consent?: { channels: Channel[]; source: string };
}

export interface ContactList {
  id: number;
  name: string;
  contact_count: number;
}

export interface RowError {
  line: number;
  message: string;
}

export interface ImportOptions {
  channels: Channel[];
  source: string;
  confirmed: boolean;
  list_id?: number;
  add_leading_zero: boolean;
  commit: boolean;
}

export interface ImportResult {
  committed: boolean;
  created: number;
  updated: number;
  unchanged: number;
  suppressed: number;
  leading_zero_added: number;
  error_count: number;
  errors: RowError[];
}

export interface Suppression {
  id: number;
  channel: Channel;
  address: string;
  reason: 'manual' | 'unsubscribe' | 'bounce';
  note: string;
  created_at: string;
  removed_at: string | null;
  removal_reason: string;
}

export interface SuppressionResult {
  added: number;
  existing: number;
  invalid_count: number;
  invalid: RowError[];
}

/** A file held in memory, or pasted text. */
export type Upload = { file: { name: string; data: Blob } } | { text: string };
