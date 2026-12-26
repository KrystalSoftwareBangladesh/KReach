<script setup lang="ts">
import type { ContactStatus } from '~/types/contact';

const STATUS = {
  ok: { label: 'Can message', tone: 'bg-success/10 text-success' },
  no_consent: { label: 'No permission', tone: 'bg-warning/10 text-warning' },
  suppressed: { label: 'Do not message', tone: 'bg-destructive/10 text-destructive' },
  no_address: { label: 'No address', tone: 'bg-muted text-muted-foreground' },
} as const;

defineProps<{ status: ContactStatus }>();
</script>

<template>
  <span class="inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium" :class="STATUS[status].tone">
    {{ STATUS[status].label }}
  </span>
</template>
