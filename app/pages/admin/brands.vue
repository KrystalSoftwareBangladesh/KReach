<script setup lang="ts">
const { can } = usePermissions();
</script>

<template>
  <BrandList v-if="can('brands.manage')" />
  <UiEmptyState v-else title="No access" description="Only a superuser manages brands." />
</template>
