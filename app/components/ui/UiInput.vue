<script setup lang="ts">
const model = defineModel<string>({ required: true });
defineProps<{ label: string; error?: string }>();
defineOptions({ inheritAttrs: false });
const id = useId();
</script>

<template>
  <div class="flex flex-col gap-1">
    <label :for="id" class="text-xs font-medium">{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      v-bind="$attrs"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="error ? `${id}-error` : undefined"
      class="h-9 rounded-lg border border-input bg-input-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      :class="{ '!border-destructive': error }"
    >
    <p v-if="error" :id="`${id}-error`" class="text-xs font-medium text-destructive">{{ error }}</p>
  </div>
</template>
