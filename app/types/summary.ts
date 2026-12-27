import type { CampaignStatus } from '~/types/campaign';
import type { MessageStatus } from '~/types/messaging';

export interface ChannelSummary {
  messages: Record<MessageStatus, number>;
  failure_rate: number | null;
  campaigns: Record<CampaignStatus, number>;
  stalled: number;
  unsubscribed: number;
  do_not_message: number;
}

export interface Summary {
  contacts: number;
  lists: number;
  sms: ChannelSummary;
  email: ChannelSummary;
}
