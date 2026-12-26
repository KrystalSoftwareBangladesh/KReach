<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core';

import type { Channel } from '~/types/brand';
import type { Content, Preview } from '~/types/messaging';

/** The message text with its server-made preview. */
const props = defineProps<{ brandId: number; channel: Channel; errors?: Record<string, string> }>();
const content = defineModel<Content>({ required: true });

const service = useTemplateService(props.brandId, props.channel);
const preview = ref<Preview | null>(null);
const failure = ref('');
let controller: AbortController | null = null;

const set = (name: keyof Content, value: string) => (content.value = { ...content.value, [name]: value });
const insert = (name: string) => set('body', `${content.value.body}{{${name}}}`);

async function load() {
  controller?.abort();
  const mine = (controller = new AbortController());
  if (!content.value.body.trim()) {
    preview.value = null;
    failure.value = '';
    return;
  }
  try {
    const result = await service.preview(content.value, 'Rina Akter', mine.signal);
    if (mine.signal.aborted) return;
    preview.value = result;
    failure.value = '';
  } catch (error) {
    if (mine.signal.aborted) return;
    const problem = toApiError(error);
    preview.value = null;
    failure.value = Object.values(problem.fieldErrors).join(' ') || problem.message;
  }
}

const later = useDebounceFn(load, 400);
watch(() => [content.value.subject, content.value.body], later);
onScopeDispose(() => controller?.abort());
void load();
</script>

<template>
  <div class="flex flex-col gap-3">
    <UiInput
      v-if="channel === 'email'"
      label="Subject"
      maxlength="200"
      :model-value="content.subject"
      :error="errors?.subject"
      @update:model-value="(value: string) => set('subject', value)"
    />
    <UiTextarea
      :label="channel === 'email' ? 'Message (HTML)' : 'Message'"
      :model-value="content.body"
      :error="errors?.body"
      @update:model-value="(value: string) => set('body', value)"
    />
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-xs text-muted-foreground">Add:</span>
      <UiButton variant="outline" size="sm" @click="insert('first_name')">First name</UiButton>
      <UiButton variant="outline" size="sm" @click="insert('full_name')">Full name</UiButton>
      <UiButton variant="outline" size="sm" @click="insert('brand')">Brand</UiButton>
    </div>
    <section aria-label="Preview" class="flex flex-col gap-1">
      <p class="text-xs font-medium">Preview</p>
      <p v-if="failure" role="alert" class="text-xs font-medium text-destructive">{{ failure }}</p>
      <template v-else-if="preview">
        <template v-if="channel === 'email'">
          <p class="font-medium">{{ preview.subject }}</p>
          <!-- An empty sandbox: nothing in the message can run or navigate. -->
          <iframe sandbox="" title="Email preview" :srcdoc="preview.body" class="h-72 w-full rounded-lg border bg-white" />
        </template>
        <template v-else>
          <p class="whitespace-pre-wrap break-words rounded-lg border px-3 py-2">{{ preview.body }}</p>
          <p class="text-xs text-muted-foreground tabular-nums">
            {{ preview.characters }} characters · {{ preview.encoding }} · {{ preview.parts }} SMS
          </p>
        </template>
      </template>
      <p v-else class="text-xs text-muted-foreground">Write the message to see it.</p>
    </section>
  </div>
</template>
