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
