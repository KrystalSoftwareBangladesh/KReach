<script setup lang="ts">
defineProps<{ page: number; totalPages: number; count: number }>();
defineEmits<{ change: [page: number] }>();
</script>

<template>
  <nav v-if="totalPages > 1" aria-label="Pages" class="flex items-center justify-between gap-2">
    <p class="text-xs text-muted-foreground tabular-nums">Page {{ page }} of {{ totalPages }} · {{ count }} in total</p>
    <div class="flex gap-2">
      <UiButton variant="outline" size="sm" :disabled="page <= 1" @click="$emit('change', page - 1)">Previous</UiButton>
      <UiButton variant="outline" size="sm" :disabled="page >= totalPages" @click="$emit('change', page + 1)">Next</UiButton>
    </div>
  </nav>
</template>
