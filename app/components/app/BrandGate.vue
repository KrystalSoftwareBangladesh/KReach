<script setup lang="ts">
import type { Permission } from '~/composables/usePermissions';

/**
 * Shows its content for the current brand only, and rebuilds it when the
 * brand changes, so nothing from the previous brand stays on screen.
 */
const props = defineProps<{ needs: Permission }>();
const brands = useBrandStore();
const { can } = usePermissions();
</script>

<template>
  <p v-if="brands.status === 'idle' || brands.status === 'loading'" class="text-muted-foreground" aria-busy="true">
    Loading…
  </p>
  <UiEmptyState v-else-if="brands.status === 'failed'" title="Could not load your brands" :description="brands.error">
    <UiButton variant="outline" @click="brands.load()">Retry</UiButton>
  </UiEmptyState>
  <UiEmptyState
    v-else-if="!brands.current"
    title="No brand yet"
    :description="can('brands.manage') ? 'Create a brand to begin.' : 'Ask your administrator to add you to a brand.'"
  >
    <NuxtLink v-if="can('brands.manage')" to="/admin/brands" class="font-medium text-primary underline">
      Go to Brands
    </NuxtLink>
  </UiEmptyState>
  <UiEmptyState
    v-else-if="!can(props.needs)"
    title="No access"
    :description="`Your role in ${brands.current.name} does not include this page.`"
  />
  <div v-else :key="brands.current.id">
    <slot :brand="brands.current" />
  </div>
</template>
