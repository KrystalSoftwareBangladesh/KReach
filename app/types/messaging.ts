import type { Channel } from '~/types/brand';

export interface Template {
  id: number;
  channel: Channel;
  name: string;
  subject: string;
  body: string;
  updated_at: string;
}

export interface Content {
  subject: string;
  body: string;
}

export interface Preview extends Content {
  characters: number;
  encoding: string;
  parts: number;
}

export type MessageStatus = 'waiting' | 'queued' | 'sending' | 'sent' | 'failed' | 'skipped' | 'cancelled';

export interface Message {
  id: number;
  channel: Channel;
  address: string;
  name: string;
  status: MessageStatus;
  is_test: boolean;
  skip_reason: string;
  error: string;
  created_at: string;
  sent_at: string | null;
}

export interface MessageDetail extends Message, Content {
  sender_name: string;
  attempts: number;
  provider_message_id: string;
}

export interface TestSend extends Content {
  sender_id: number;
  to: string;
  masked: boolean;
}
