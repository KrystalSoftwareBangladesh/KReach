<script setup lang="ts">
defineProps<{ title: string; description: string }>();
</script>

<template>
  <div class="rounded-xl border bg-card p-8 text-center">
    <h2 class="text-base font-semibold">{{ title }}</h2>
    <p class="mt-1 text-sm text-muted-foreground">{{ description }}</p>
    <div v-if="$slots.default" class="mt-4 flex justify-center">
      <slot />
    </div>
  </div>
</template>
