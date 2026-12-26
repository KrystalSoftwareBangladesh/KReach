<script setup lang="ts">
const props = defineProps<{ status: string }>();
const COLOUR: Record<string, string> = {
  sent: 'text-success',
  completed: 'text-success',
  failed: 'text-destructive',
  cancelled: 'text-muted-foreground',
  skipped: 'text-warning',
};
</script>

<template>
  <span class="whitespace-nowrap text-xs font-medium" :class="COLOUR[props.status]">
    {{ STATUS_LABEL[status] ?? status }}
  </span>
</template>
