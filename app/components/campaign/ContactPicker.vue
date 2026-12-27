<script setup lang="ts">
import { useDebounceFn } from '@vueuse/core';

import type { Contact } from '~/types/contact';

const props = defineProps<{ brandId: number; error?: string }>();
const selected = defineModel<number[]>({ required: true });

const service = useContactService(props.brandId);
const search = ref('');
const found = ref<Contact[]>([]);
const total = ref(0);
const failed = ref(false);
let request = 0;

async function load() {
  const mine = ++request;
  try {
    const result = await service.list(1, search.value.trim() ? { search: search.value.trim() } : {});
    if (mine !== request) return;
    found.value = result.results;
    total.value = result.count;
    failed.value = false;
  } catch {
    if (mine === request) failed.value = true;
  }
}
const later = useDebounceFn(load, 300);
watch(search, later);
void load();

const toggle = (id: number, on: boolean) =>
  (selected.value = on ? [...selected.value, id] : selected.value.filter((item) => item !== id));
</script>

<template>
  <fieldset class="flex flex-col gap-2 rounded-lg border p-3">
    <legend class="px-1 text-xs font-medium">Contacts ({{ selected.length }} chosen)</legend>
    <UiInput v-model="search" label="Search contacts" type="search" />
    <p v-if="failed" role="alert" class="text-xs text-destructive">Contacts could not be loaded.</p>
    <div class="flex max-h-40 flex-col gap-1 overflow-y-auto">
      <UiCheckbox
        v-for="contact in found"
        :key="contact.id"
        :label="[contact.name, contact.phone, contact.email].filter(Boolean).join(' · ')"
        :model-value="selected.includes(contact.id)"
        @update:model-value="(on: boolean) => toggle(contact.id, on)"
      />
    </div>
    <p v-if="total > found.length" class="text-xs text-muted-foreground">
      Showing {{ found.length }} of {{ total }}. Search to narrow.
    </p>
    <p v-if="error" class="text-xs font-medium text-destructive">{{ error }}</p>
  </fieldset>
</template>
