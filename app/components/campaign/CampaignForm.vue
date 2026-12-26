<script setup lang="ts">
import type { Brand, Channel } from '~/types/brand';
import type { Audience, Campaign } from '~/types/campaign';
import type { ContactList } from '~/types/contact';
import type { Content, Template } from '~/types/messaging';

const props = defineProps<{ brand: Brand; channel: Channel; campaign?: Campaign | null }>();
const emit = defineEmits<{ close: []; saved: [campaign: Campaign] }>();

const service = useCampaignService(props.brand.id, props.channel);
const { options: senders, failed: sendersFailed } = useSenders(props.brand.id, props.channel);
const current = props.campaign;

const name = ref(current?.name ?? '');
const sender = ref(current ? String(current.sender_id) : '');
const content = ref<Content>({ subject: current?.subject ?? '', body: current?.body ?? '' });
const masked = ref(current?.masked ?? true);
const audience = ref<string>(current?.audience ?? 'all');
const listIds = ref<number[]>([...(current?.list_ids ?? [])]);
const contactIds = ref<number[]>([...(current?.contact_ids ?? [])]);
const batchSize = ref(String(current?.batch_size ?? 100));
const batchGap = ref(String(current?.batch_gap_seconds ?? 60));
watch(senders, (value) => (sender.value ||= value[0]?.value ?? ''));

const snapshot = () =>
  JSON.stringify([name.value, content.value, masked.value, audience.value, listIds.value, contactIds.value,
    batchSize.value, batchGap.value]);
const before = snapshot();

const lists = ref<ContactList[]>([]);
const templates = ref<Template[]>([]);
const template = ref('');
const loadFailed = ref(false);
async function load() {
  try {
    const [allLists, page] = await Promise.all([
      useContactService(props.brand.id).allLists(),
      useTemplateService(props.brand.id, props.channel).list(1, undefined, 100),
    ]);
    lists.value = allLists;
    templates.value = page.results;
  } catch {
    loadFailed.value = true;
  }
}
void load();

/** The campaign keeps its own copy, so this only fills the fields. */
function useTemplate(id: string) {
  template.value = id;
  const chosen = templates.value.find((item) => String(item.id) === id);
  if (chosen) content.value = { subject: chosen.subject, body: chosen.body };
}

const toggleList = (id: number, on: boolean) =>
  (listIds.value = on ? [...listIds.value, id] : listIds.value.filter((item) => item !== id));

const errors = ref<Record<string, string>>({});
const message = ref('');
const busy = ref(false);

async function submit() {
  busy.value = true;
  errors.value = {};
  message.value = '';
  try {
    const saved = await service.save(current?.id ?? null, {
      name: name.value,
      sender_id: Number(sender.value),
      ...content.value,
      masked: masked.value,
      audience: audience.value as Audience,
      list_ids: listIds.value,
      contact_ids: contactIds.value,
      batch_size: Number(batchSize.value),
      batch_gap_seconds: Number(batchGap.value),
    });
    emit('saved', saved);
  } catch (error) {
    const result = formErrors(error, [
      'name', 'sender_id', 'subject', 'body', 'list_ids', 'contact_ids', 'batch_size', 'batch_gap_seconds',
    ]);
    errors.value = result.fields;
    message.value = result.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <UiDialog :title="current ? 'Edit campaign' : 'New campaign'" :dirty="snapshot() !== before" @close="emit('close')">
    <form class="flex flex-col gap-3" novalidate @submit.prevent="submit">
      <p v-if="message" role="alert" class="text-destructive">{{ message }}</p>
      <p v-if="loadFailed || sendersFailed" role="alert" class="text-destructive">
        Some choices could not be loaded. Close and try again.
      </p>
      <UiInput v-model="name" label="Name" maxlength="100" :error="errors.name" />
      <UiSelect v-model="sender" label="Send with" :options="senders" :error="errors.sender_id" />
      <UiSelect
        v-if="templates.length"
        label="Start from a template"
        :options="[{ value: '', label: 'None' }, ...templates.map((item) => ({ value: String(item.id), label: item.name }))]"
        :model-value="template"
        @update:model-value="useTemplate"
      />
      <ContentFields v-model="content" :brand-id="brand.id" :channel="channel" :errors="errors" />
      <UiCheckbox v-if="channel === 'sms'" v-model="masked" label="Show the sender name (masked)" />

      <UiSelect
        v-model="audience"
        label="Send to"
        :options="[
          { value: 'all', label: 'All contacts' },
          { value: 'lists', label: 'Chosen lists' },
          { value: 'contacts', label: 'Chosen contacts' },
        ]"
      />
      <fieldset v-if="audience === 'lists'" class="flex flex-col gap-1 rounded-lg border p-3">
        <legend class="px-1 text-xs font-medium">Lists</legend>
        <p v-if="!lists.length" class="text-xs text-muted-foreground">There are no lists yet.</p>
        <UiCheckbox
          v-for="item in lists"
          :key="item.id"
          :label="`${item.name} (${item.contact_count})`"
          :model-value="listIds.includes(item.id)"
          @update:model-value="(on: boolean) => toggleList(item.id, on)"
        />
        <p v-if="errors.list_ids" class="text-xs font-medium text-destructive">{{ errors.list_ids }}</p>
      </fieldset>
      <ContactPicker v-if="audience === 'contacts'" v-model="contactIds" :brand-id="brand.id" :error="errors.contact_ids" />

      <div class="grid gap-3 sm:grid-cols-2">
        <UiInput v-model="batchSize" label="Messages per batch" type="number" min="1" max="1000" :error="errors.batch_size" />
        <UiInput v-model="batchGap" label="Seconds between batches" type="number" min="10" max="3600" :error="errors.batch_gap_seconds" />
      </div>
      <div class="flex justify-end">
        <UiButton type="submit" :busy="busy">Save campaign</UiButton>
      </div>
    </form>
  </UiDialog>
</template>
