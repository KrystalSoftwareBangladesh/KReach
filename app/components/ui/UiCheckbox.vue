<script setup lang="ts">
const model = defineModel<boolean>({ required: true });
defineProps<{ label: string; error?: string; hideLabel?: boolean }>();
defineOptions({ inheritAttrs: false });
const id = useId();
</script>

<template>
  <div class="flex flex-col gap-1">
    <label class="flex items-start gap-2 text-sm">
      <input
        v-model="model"
        v-bind="$attrs"
        type="checkbox"
        class="mt-0.5 h-4 w-4 shrink-0 rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :aria-describedby="error ? `${id}-error` : undefined"
      >
      <span :class="{ 'sr-only': hideLabel }">{{ label }}</span>
    </label>
    <p v-if="error" :id="`${id}-error`" class="text-xs font-medium text-destructive">{{ error }}</p>
  </div>
</template>
