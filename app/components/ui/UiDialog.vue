<script setup lang="ts">
import { X } from '@lucide/vue';

/** A native modal dialog. It asks before discarding unsaved input. */
const props = defineProps<{ title: string; dirty?: boolean }>();
const emit = defineEmits<{ close: [] }>();

const element = ref<HTMLDialogElement>();
const asking = ref(false);
const id = useId();

function requestClose() {
  if (props.dirty && !asking.value) asking.value = true;
  else emit('close');
}

onMounted(() => element.value?.showModal?.());
defineExpose({ requestClose });
</script>

<template>
  <dialog
    ref="element"
    :aria-labelledby="id"
    class="w-full max-w-lg rounded-xl border bg-card p-0 text-foreground shadow-lg backdrop:bg-black/60"
    @cancel.prevent="requestClose"
    @close="emit('close')"
  >
    <div class="flex items-center justify-between border-b px-4 py-3">
      <h2 :id="id" class="text-base font-semibold">{{ title }}</h2>
      <UiButton variant="ghost" size="icon" aria-label="Close" title="Close" @click="requestClose">
        <X class="h-4 w-4" aria-hidden="true" />
      </UiButton>
    </div>
    <div class="max-h-[70vh] overflow-y-auto p-4">
      <div v-if="asking" role="alert" class="mb-4 flex flex-wrap items-center gap-2 rounded-lg border border-warning px-3 py-2">
        <span class="mr-auto">Discard your changes?</span>
        <UiButton variant="outline" size="sm" @click="asking = false">Keep editing</UiButton>
        <UiButton variant="destructive" size="sm" @click="emit('close')">Discard</UiButton>
      </div>
      <slot />
    </div>
  </dialog>
</template>
