<script setup lang="ts">
import type { RowError } from '~/types/contact';

defineProps<{ errors: RowError[]; total: number }>();
</script>

<template>
  <div v-if="total" class="flex flex-col gap-1">
    <p class="font-medium text-destructive">
      {{ total }} {{ total === 1 ? 'row was' : 'rows were' }} not accepted<template v-if="total > errors.length">
        (first {{ errors.length }} shown)</template>:
    </p>
    <ul class="max-h-40 overflow-y-auto rounded-lg border px-3 py-2 text-xs">
      <li v-for="(row, index) in errors" :key="index">Line {{ row.line }}: {{ row.message }}</li>
    </ul>
  </div>
</template>
