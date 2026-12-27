/** A moment in the brand's timezone, whatever the reader's is. */
export function formatDate(value: string | null, timeZone: string): string {
  if (!value) return '—';
  return new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone })
    .format(new Date(value));
}

export const STATUS_LABEL: Record<string, string> = {
  waiting: 'Waiting',
  queued: 'Queued',
  sending: 'Sending',
  sent: 'Sent',
  failed: 'Failed',
  skipped: 'Skipped',
  cancelled: 'Cancelled',
  draft: 'Draft',
  scheduled: 'Scheduled',
  completed: 'Completed',
};

export const SKIP_LABEL: Record<string, string> = {
  no_address: 'No address',
  no_consent: 'No permission',
  suppressed: 'Do not message',
  campaign_cancelled: 'Campaign cancelled',
  sender_unavailable: 'Sender unavailable',
};

export const PERIODS = [
  { value: 'today', label: 'Today' },
  { value: '7d', label: 'Last 7 days' },
  { value: '30d', label: 'Last 30 days' },
  { value: 'all', label: 'All time' },
];
