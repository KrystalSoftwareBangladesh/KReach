import type { Channel } from '~/types/brand';

export const CHANNEL_LABEL: Record<Channel, string> = { sms: 'SMS', email: 'Email' };

export const isChannel = (value: unknown): value is Channel => value === 'sms' || value === 'email';
