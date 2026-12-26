<script setup lang="ts">
import type { Upload } from '~/types/contact';

/** Choose a file or paste text. */
const props = defineProps<{ pasteLabel: string; placeholder: string; error?: string }>();
const emit = defineEmits<{ change: [upload: Upload | null] }>();

const mode = ref('file');
const text = ref('');
const chosen = ref('');
const problem = ref('');
let file: { name: string; data: Blob } | null = null;

function announce() {
  if (mode.value === 'file') emit('change', file ? { file } : null);
  else emit('change', text.value.trim() ? { text: text.value } : null);
}

async function pick(event: Event) {
  const input = event.target as HTMLInputElement;
  const picked = input.files?.[0];
  if (!picked) return;
  problem.value = '';
  file = null;
  chosen.value = '';
  try {
    // Copied now, so editing the file later cannot break the upload.
    file = { name: picked.name, data: new Blob([await picked.arrayBuffer()]) };
    chosen.value = picked.name;
  } catch {
    problem.value = 'This file could not be read. Choose it again.';
  }
  input.value = ''; // lets the same file be chosen again
  announce();
}

watch([mode, text], announce);
const id = useId();
</script>

<template>
  <div class="flex flex-col gap-2">
    <UiSelect
      v-model="mode"
      label="Source"
      :options="[{ value: 'file', label: 'Excel or CSV file' }, { value: 'text', label: 'Paste text' }]"
    />
    <div v-if="mode === 'file'" class="flex flex-col gap-1">
      <label :for="id" class="text-xs font-medium">File (.xlsx or .csv, up to 5 MB)</label>
      <input :id="id" type="file" accept=".xlsx,.csv,.txt" class="text-sm" @change="pick">
      <p v-if="chosen" class="text-xs text-muted-foreground">Chosen: {{ chosen }}</p>
    </div>
    <UiTextarea v-else v-model="text" :label="props.pasteLabel" :placeholder="props.placeholder" />
    <p v-if="problem || error" role="alert" class="text-xs font-medium text-destructive">{{ problem || error }}</p>
  </div>
</template>
