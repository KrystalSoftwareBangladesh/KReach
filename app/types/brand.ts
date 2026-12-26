export type Role = 'viewer' | 'editor' | 'sender' | 'admin';

export interface Page<T> {
  count: number;
  total_pages: number;
  current_page: number;
  results: T[];
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  timezone: string;
  country: string;
  accent_color: string;
  is_active: boolean;
  role: Role;
}

export type BrandInput = Pick<Brand, 'name' | 'timezone' | 'country' | 'accent_color'>;

export interface Member {
  id: number;
  role: Role;
  user: { id: number; email: string; name: string; is_active: boolean };
}

export type Channel = 'sms' | 'email';

export interface ProviderField {
  name: string;
  label: string;
  type: 'text' | 'integer' | 'email' | 'choice';
  required: boolean;
  choices: string[];
  binds_secrets: boolean;
}

export interface Provider {
  key: string;
  channel: Channel;
  label: string;
  config: ProviderField[];
  secrets: ProviderField[];
}

/** Below admin the API returns only the first four properties. */
export interface SenderAccount {
  id: number;
  name: string;
  channel: Channel;
  provider: string;
  config?: Record<string, string | number>;
  saved_credentials?: string[];
  rate_limit_per_minute?: number;
}

export interface SenderInput {
  name: string;
  channel?: Channel;
  provider?: string;
  config: Record<string, string>;
  credentials: Record<string, string>;
  rate_limit_per_minute: string;
}
