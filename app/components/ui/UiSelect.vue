<script setup lang="ts">
const model = defineModel<string>({ required: true });
defineProps<{
  label: string;
  options: { value: string; label: string }[];
  error?: string;
  hideLabel?: boolean;
}>();
defineOptions({ inheritAttrs: false });
const id = useId();
</script>

<template>
  <div class="flex min-w-0 flex-col gap-1">
    <label :for="id" class="text-xs font-medium" :class="{ 'sr-only': hideLabel }">{{ label }}</label>
    <select
      :id="id"
      v-model="model"
      v-bind="$attrs"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="error ? `${id}-error` : undefined"
      class="h-9 max-w-full rounded-lg border border-input bg-input-background px-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
      :class="{ '!border-destructive': error }"
    >
      <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>
    <p v-if="error" :id="`${id}-error`" class="text-xs font-medium text-destructive">{{ error }}</p>
  </div>
</template>
