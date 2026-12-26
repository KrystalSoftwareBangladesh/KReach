<script setup lang="ts">
import type { Brand, Member, Role } from '~/types/brand';

const props = defineProps<{ brand: Brand }>();

const roles = [
  { value: 'viewer', label: 'Viewer' },
  { value: 'editor', label: 'Editor' },
  { value: 'sender', label: 'Sender' },
  { value: 'admin', label: 'Admin' },
];
const service = useMemberService(props.brand.id);
const brands = useBrandStore();
const auth = useAuthStore();
const { dialog, open, close } = useDialogQuery();
const list = reactive(useList((page, signal) => service.list(page, signal)));

const form = reactive({ email: '', role: 'viewer' });
const fields = ref<Record<string, string>>({});
const formMessage = ref('');
const target = ref<Member | null>(null);
const failure = ref('');
const busy = ref(false);

watch(dialog, () => {
  Object.assign(form, { email: '', role: 'viewer' });
  fields.value = {};
  formMessage.value = '';
});

/** A change to your own membership changes what you can see. */
async function changed(member: Member) {
  if (member.user.id === auth.user?.id) await brands.load();
  await list.load();
}

async function add() {
  busy.value = true;
  formMessage.value = '';
  fields.value = {};
  try {
    const member = await service.add(form.email, form.role as Role);
    await close();
    await changed(member);
  } catch (error) {
    ({ fields: fields.value, message: formMessage.value } = formErrors(error, ['email', 'role']));
  } finally {
    busy.value = false;
  }
}

async function setRole(member: Member, role: string) {
  failure.value = '';
  try {
    await service.setRole(member.id, role as Role);
    await changed(member);
  } catch (error) {
    failure.value = formErrors(error, []).message;
    await list.load();
  }
}

async function remove(member: Member) {
  busy.value = true;
  failure.value = '';
  try {
    await service.remove(member.id);
    target.value = null;
    await changed(member);
  } catch (error) {
    failure.value = formErrors(error, []).message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex items-center justify-between gap-2">
      <h1 class="text-xl font-semibold">Members of {{ brand.name }}</h1>
      <UiButton @click="open('new')">Add member</UiButton>
    </div>
    <p v-if="failure && !target" role="alert" class="text-destructive">{{ failure }}</p>
    <UiTable
      :columns="['Person', 'Role', 'Actions']"
      :status="list.status"
      :rows="list.items.length"
      :error="list.error"
      empty-text="No members yet."
      @retry="list.load()"
    >
      <tr v-for="member in list.items" :key="member.id">
        <td class="px-4 py-2">
          <p class="font-medium">{{ member.user.name || member.user.email }}</p>
          <p v-if="member.user.name" class="text-xs text-muted-foreground">{{ member.user.email }}</p>
        </td>
        <td class="px-4 py-2">
          <UiSelect
            :label="`Role of ${member.user.email}`"
            hide-label
            :options="roles"
            :model-value="member.role"
            @update:model-value="(role: string) => setRole(member, role)"
          />
        </td>
        <td class="px-4 py-2">
          <UiButton variant="ghost" size="sm" @click="target = member; failure = ''">Remove</UiButton>
        </td>
      </tr>
    </UiTable>
    <UiPagination :page="list.page" :total-pages="list.totalPages" :count="list.count" @change="list.setPage" />

    <UiDialog v-if="dialog === 'new'" title="Add member" :dirty="!!form.email" @close="close">
      <form class="flex flex-col gap-3" novalidate @submit.prevent="add">
        <p class="text-muted-foreground">The person needs an account already. A superuser creates accounts.</p>
        <p v-if="formMessage" role="alert" class="text-destructive">{{ formMessage }}</p>
        <UiInput v-model="form.email" label="Email" type="email" autocomplete="off" :error="fields.email" />
        <UiSelect v-model="form.role" label="Role" :options="roles" :error="fields.role" />
        <div class="flex justify-end">
          <UiButton type="submit" :busy="busy">Add</UiButton>
        </div>
      </form>
    </UiDialog>
    <UiConfirm
      v-if="target"
      title="Remove member"
      confirm-label="Remove"
      :busy="busy"
      :error="failure"
      @close="target = null; failure = ''"
      @confirm="remove(target)"
    >
      {{ target.user.email }} will lose access to {{ brand.name }}.
    </UiConfirm>
  </div>
</template>
