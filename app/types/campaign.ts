import type { Channel } from '~/types/brand';
import type { Content, MessageStatus } from '~/types/messaging';

export type CampaignStatus = 'draft' | 'scheduled' | 'sending' | 'completed' | 'cancelled';
export type Audience = 'all' | 'lists' | 'contacts';

export interface CampaignInput extends Content {
  name: string;
  sender_id: number;
  masked: boolean;
  audience: Audience;
  list_ids: number[];
  contact_ids: number[];
  batch_size: number;
  batch_gap_seconds: number;
}

export interface Campaign extends CampaignInput {
  id: number;
  channel: Channel;
  status: CampaignStatus;
  scheduled_at: string | null;
  completed_at: string | null;
  counts: Record<MessageStatus | 'total', number>;
  stalled: boolean;
}

export interface AudienceCounts {
  total: number;
  sendable: number;
  no_address: number;
  no_consent: number;
  suppressed: number;
}
