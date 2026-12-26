<script setup lang="ts">
defineProps<{ title: string; confirmLabel: string; busy?: boolean; error?: string }>();
const emit = defineEmits<{ confirm: []; close: [] }>();
</script>

<template>
  <UiDialog :title="title" @close="emit('close')">
    <p class="text-sm"><slot /></p>
    <p v-if="error" role="alert" class="mt-3 text-sm text-destructive">{{ error }}</p>
    <div class="mt-4 flex justify-end gap-2">
      <UiButton variant="outline" @click="emit('close')">Cancel</UiButton>
      <UiButton variant="destructive" :busy="busy" @click="emit('confirm')">{{ confirmLabel }}</UiButton>
    </div>
  </UiDialog>
</template>
