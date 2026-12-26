<script setup lang="ts">
import { navigation } from '~/utils/navigation';

defineProps<{ collapsed?: boolean }>();

const { can } = usePermissions();
const items = computed(() => navigation.filter((item) => !item.needs || can(item.needs)));
</script>

<template>
  <nav aria-label="Main" class="flex flex-col gap-1 p-2">
    <NuxtLink
      v-for="item in items"
      :key="item.to"
      :to="item.to"
      :title="collapsed ? item.label : undefined"
      class="flex h-9 items-center gap-3 rounded-lg px-3 font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      :class="{ 'justify-center': collapsed }"
      active-class="!bg-primary-soft !text-primary"
    >
      <component :is="item.icon" class="h-4 w-4 shrink-0" aria-hidden="true" />
      <span :class="{ 'sr-only': collapsed }">{{ item.label }}</span>
    </NuxtLink>
  </nav>
</template>
