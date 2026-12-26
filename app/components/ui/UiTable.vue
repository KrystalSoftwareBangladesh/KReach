<script setup lang="ts">
defineProps<{
  columns: string[];
  status: 'loading' | 'ready' | 'failed';
  rows: number;
  error?: string;
  emptyText: string;
}>();
defineEmits<{ retry: [] }>();
</script>

<template>
  <div v-if="status === 'failed'" role="alert" class="rounded-xl border bg-card p-6 text-center">
    <p class="text-destructive">{{ error }}</p>
    <UiButton class="mt-3" variant="outline" size="sm" @click="$emit('retry')">Retry</UiButton>
  </div>
  <div v-else class="overflow-x-auto rounded-xl border bg-card" :aria-busy="status === 'loading'">
    <table class="w-full text-left text-sm">
      <thead class="border-b text-xs font-medium text-muted-foreground">
        <tr>
          <th v-for="column in columns" :key="column" scope="col" class="px-4 py-2 font-medium">{{ column }}</th>
        </tr>
      </thead>
      <tbody class="divide-y">
        <template v-if="status === 'loading'">
          <tr v-for="row in 3" :key="row">
            <td v-for="column in columns" :key="column" class="px-4 py-3">
              <div class="h-4 animate-pulse rounded bg-muted" />
            </td>
          </tr>
        </template>
        <tr v-else-if="!rows">
          <td :colspan="columns.length" class="px-4 py-8 text-center text-muted-foreground">{{ emptyText }}</td>
        </tr>
        <slot v-else />
      </tbody>
    </table>
  </div>
</template>
